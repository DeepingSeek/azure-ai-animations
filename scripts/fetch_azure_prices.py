#!/usr/bin/env python3
"""Fetch Azure OpenAI retail prices into pricing/data/prices.json. Stdlib only.

The pricing page is published from the branch (not from Actions), so the JSON is
committed. The file is rewritten only when the price rows change; `updated_at`
records the last change, which keeps the daily workflow quiet most days.

Guards:
- A failed request, or fewer than MIN_ITEMS rows, leaves the existing file alone.
- A drop of more than half the rows versus the existing file is refused.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

API = "https://prices.azure.com/api/retail/prices"
SERVICE_NAME = "Foundry Models"  # serviceName of the OpenAI meters (not "Azure OpenAI")
PRODUCT_KEYWORD = "OpenAI"  # product names look like "Azure OpenAI GPT5"
CURRENCY = "USD"  # the retail API does not return CNY
PRICE_TYPE = "Consumption"  # pay-as-you-go only; reservations are out of scope
PAGE_SIZE = 1000
MAX_PAGES = 200  # guard against an endless paging loop
MIN_ITEMS = 100  # guard: fewer rows means the API or the filter changed
MAX_DROP_RATIO = 0.5  # guard: refuse a rewrite that drops half the rows
TIMEOUT_SECONDS = 60
SCHEMA_VERSION = 1
DEFAULT_OUT = Path(__file__).resolve().parents[1] / "pricing" / "data" / "prices.json"

FILTER = (
    f"serviceName eq '{SERVICE_NAME}' "
    f"and contains(productName,'{PRODUCT_KEYWORD}') "
    f"and currencyCode eq '{CURRENCY}' "
    f"and type eq '{PRICE_TYPE}'"
)


def get_json(url: str) -> dict[str, Any]:
    request = urllib.request.Request(url, headers={"Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        loaded: dict[str, Any] = json.load(response)
        return loaded


def fetch_rows() -> list[dict[str, Any]]:
    """Page with $skip. NextPageLink is not followed: after page 2 it rewrites $top to a
    negative value and the API answers 400."""
    rows: list[dict[str, Any]] = []
    for page_index in range(MAX_PAGES):
        # quote (not quote_plus): the API does not read "+" as a space.
        query = urllib.parse.urlencode(
            {"$filter": FILTER, "$top": PAGE_SIZE, "$skip": page_index * PAGE_SIZE},
            quote_via=urllib.parse.quote,
        )
        items: list[dict[str, Any]] = get_json(f"{API}?{query}").get("Items") or []
        rows.extend(items)
        if len(items) < PAGE_SIZE:
            return rows
    raise RuntimeError(f"more than {MAX_PAGES} pages; refusing to continue")


def normalize(raw: dict[str, Any]) -> dict[str, Any]:
    return {
        "product": raw.get("productName") or "",
        "sku": raw.get("skuName") or "",
        "meter": raw.get("meterName") or "",
        "unit": raw.get("unitOfMeasure") or "",
        "price": raw.get("retailPrice"),
        "region": raw.get("armRegionName") or "",
        "location": raw.get("location") or "",
        "type": raw.get("type") or "",
        "tier_min": raw.get("tierMinimumUnits") or 0,
        "effective": (raw.get("effectiveStartDate") or "")[:10],
        "meter_id": raw.get("meterId") or "",
    }


def build_items(raw_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Drop rows without a price, de-duplicate on the key fields, sort for stable output."""
    seen: set[tuple[Any, ...]] = set()
    items: list[dict[str, Any]] = []
    for raw in raw_rows:
        if raw.get("retailPrice") is None:
            continue
        rec = normalize(raw)
        key = (rec["meter_id"], rec["region"], rec["tier_min"], rec["type"], rec["sku"])
        if key in seen:
            continue
        seen.add(key)
        items.append(rec)
    items.sort(key=lambda r: (r["product"], r["sku"], r["meter"], r["region"], r["tier_min"]))
    return items


def load_previous(path: Path) -> dict[str, Any] | None:
    if not path.exists():
        return None
    try:
        loaded: dict[str, Any] = json.loads(path.read_text(encoding="utf-8"))
        return loaded
    except (OSError, ValueError):
        return None


def run(out: Path) -> int:
    try:
        rows = fetch_rows()
    except (urllib.error.URLError, OSError, ValueError, RuntimeError) as error:
        print(f"fetch failed, keeping existing file: {error}", file=sys.stderr)
        return 1

    items = build_items(rows)
    if len(items) < MIN_ITEMS:
        print(f"only {len(items)} rows (< {MIN_ITEMS}); keeping existing file", file=sys.stderr)
        return 1

    previous = load_previous(out)
    previous_items: list[dict[str, Any]] = (previous or {}).get("items") or []
    if previous_items:
        if len(items) < len(previous_items) * MAX_DROP_RATIO:
            print(
                f"row count fell from {len(previous_items)} to {len(items)}; refusing rewrite",
                file=sys.stderr,
            )
            return 1
        if previous_items == items:
            print(f"no price changes ({len(items)} rows)")
            return 0

    payload = {
        "schema_version": SCHEMA_VERSION,
        "source": API,
        "service": SERVICE_NAME,
        "price_type": PRICE_TYPE,
        "currency": CURRENCY,
        "updated_at": datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "count": len(items),
        "items": items,
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    # Indented JSON so that a price change shows up as a readable git diff.
    out.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {len(items)} rows to {out}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Snapshot Azure OpenAI retail prices.")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="output JSON path")
    args = parser.parse_args(argv)
    return run(args.out)


if __name__ == "__main__":
    sys.exit(main())
