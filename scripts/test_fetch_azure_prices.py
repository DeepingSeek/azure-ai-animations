"""Tests for fetch_azure_prices.py. Run: python -m unittest discover -s scripts -p "test_*.py"."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path
from typing import Any
from unittest import mock

import fetch_azure_prices as fp


def row(meter_id: str, price: float | None = 1.0, region: str = "eastus") -> dict[str, Any]:
    return {
        "productName": "Azure OpenAI GPT5",
        "skuName": "GPT5",
        "meterName": f"meter {meter_id}",
        "unitOfMeasure": "1M",
        "retailPrice": price,
        "armRegionName": region,
        "location": "US East",
        "type": "Consumption",
        "tierMinimumUnits": 0,
        "effectiveStartDate": "2026-03-01T00:00:00Z",
        "meterId": meter_id,
    }


class BuildItemsTests(unittest.TestCase):
    def test_skips_null_price_and_dedupes(self) -> None:
        items = fp.build_items([row("a"), row("a"), row("b", price=None), row("c", 0.0)])
        self.assertEqual([i["meter_id"] for i in items], ["a", "c"])
        self.assertEqual(items[1]["price"], 0.0)

    def test_same_meter_other_region_kept(self) -> None:
        self.assertEqual(len(fp.build_items([row("a", region="eastus"), row("a", region="westus")])), 2)

    def test_order_independent(self) -> None:
        self.assertEqual(fp.build_items([row("b"), row("a")]), fp.build_items([row("a"), row("b")]))


class FetchRowsTests(unittest.TestCase):
    def test_pages_with_skip_until_short_page(self) -> None:
        full = [row(f"m{i}") for i in range(fp.PAGE_SIZE)]
        pages = [{"Items": full}, {"Items": [row("last")]}]
        urls: list[str] = []

        def fake_get(url: str) -> dict[str, Any]:
            urls.append(url)
            return pages[len(urls) - 1]

        with mock.patch.object(fp, "get_json", side_effect=fake_get):
            rows = fp.fetch_rows()

        self.assertEqual(len(rows), fp.PAGE_SIZE + 1)
        self.assertIn("%24skip=0", urls[0])
        self.assertIn(f"%24skip={fp.PAGE_SIZE}", urls[1])


class RunTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.out = Path(self._tmp.name) / "prices.json"

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def _run_with(self, rows: list[dict[str, Any]]) -> int:
        with mock.patch.object(fp, "fetch_rows", return_value=rows):
            return fp.run(self.out)

    def test_too_few_rows_refused(self) -> None:
        self.assertEqual(self._run_with([row(f"m{i}") for i in range(5)]), 1)
        self.assertFalse(self.out.exists())

    def test_fetch_error_keeps_existing_file(self) -> None:
        self.out.write_text('{"items": []}', encoding="utf-8")
        with mock.patch.object(fp, "fetch_rows", side_effect=OSError("down")):
            self.assertEqual(fp.run(self.out), 1)
        self.assertEqual(self.out.read_text(encoding="utf-8"), '{"items": []}')

    def test_first_run_writes_with_updated_at(self) -> None:
        rows = [row(f"m{i}") for i in range(fp.MIN_ITEMS)]
        self.assertEqual(self._run_with(rows), 0)
        data = json.loads(self.out.read_text(encoding="utf-8"))
        self.assertEqual(data["count"], fp.MIN_ITEMS)
        self.assertTrue(data["updated_at"].endswith("Z"))

    def test_unchanged_prices_do_not_rewrite(self) -> None:
        rows = [row(f"m{i}") for i in range(fp.MIN_ITEMS)]
        self._run_with(rows)
        first = self.out.read_text(encoding="utf-8")
        self.assertEqual(self._run_with(rows), 0)
        self.assertEqual(self.out.read_text(encoding="utf-8"), first)

    def test_changed_price_rewrites(self) -> None:
        self._run_with([row(f"m{i}", price=1.0) for i in range(fp.MIN_ITEMS)])
        self._run_with([row(f"m{i}", price=2.0) for i in range(fp.MIN_ITEMS)])
        data = json.loads(self.out.read_text(encoding="utf-8"))
        self.assertEqual(data["items"][0]["price"], 2.0)

    def test_large_row_drop_refused(self) -> None:
        self._run_with([row(f"m{i}") for i in range(fp.MIN_ITEMS * 4)])
        self.assertEqual(self._run_with([row(f"m{i}") for i in range(fp.MIN_ITEMS)]), 1)
        self.assertEqual(json.loads(self.out.read_text(encoding="utf-8"))["count"], fp.MIN_ITEMS * 4)


if __name__ == "__main__":
    unittest.main()
