// Azure OpenAI price lookup: plain JS, no build step.
// Data: data/prices.json (written daily by scripts/fetch_azure_prices.py).

const DATA_URL = "data/prices.json";
const PAGE = 200;
const DEFAULT_REGION = "eastus2";
const DEFAULT_DEPLOY = "全球";
const FX_KEY = "pricing-fx";
const DEPLOYS = ["全球", "数据区", "区域", "批处理"];
const PRICE_KINDS = ["输入", "输出", "缓存输入"];

const PRODUCT_LABELS = {
  "Azure OpenAI GPT5": "GPT-5 系列",
  "Azure OpenAI GPT6": "GPT-6 系列",
  "Azure OpenAI Reasoning": "推理模型（o 系列）",
  "Azure OpenAI Media": "图像 / 音频 / 视频",
  "Azure OpenAI": "标准模型与工具（GPT-4o、GPT-4.1 等）",
  "Azure OpenAI PP FT GPT4s": "微调模型（GPT-4 系列）",
  "Azure OpenAI OSS Models": "开源模型",
  "Azure OpenAI Embedding": "向量嵌入（Embedding）",
  "Azure OpenAI Free Meter": "免费额度计量",
};

// Short names for the quick-filter chips (the full labels are too long for a chip).
const CHIP_LABELS = {
  "Azure OpenAI GPT5": "GPT-5",
  "Azure OpenAI GPT6": "GPT-6",
  "Azure OpenAI Reasoning": "推理（o 系列）",
  "Azure OpenAI Media": "图像 / 音频 / 视频",
  "Azure OpenAI": "标准模型",
  "Azure OpenAI PP FT GPT4s": "微调",
  "Azure OpenAI OSS Models": "开源模型",
  "Azure OpenAI Embedding": "Embedding",
  "Azure OpenAI Free Meter": "免费额度",
};

const REGION_LABELS = {
  Global: "全球",
  global: "全球",
  eastus: "美国东部",
  eastus2: "美国东部 2",
  centralus: "美国中部",
  northcentralus: "美国中北部",
  southcentralus: "美国中南部",
  westcentralus: "美国中西部",
  westus: "美国西部",
  westus2: "美国西部 2",
  westus3: "美国西部 3",
  usgovvirginia: "美国政府弗吉尼亚",
  usgovarizona: "美国政府亚利桑那",
  usgovtexas: "美国政府得克萨斯",
  canadacentral: "加拿大中部",
  canadaeast: "加拿大东部",
  brazilsouth: "巴西南部",
  mexicocentral: "墨西哥中部",
  northeurope: "北欧",
  westeurope: "西欧",
  uksouth: "英国南部",
  ukwest: "英国西部",
  francecentral: "法国中部",
  germanywestcentral: "德国西中部",
  italynorth: "意大利北部",
  spaincentral: "西班牙中部",
  polandcentral: "波兰中部",
  swedencentral: "瑞典中部",
  norwayeast: "挪威东部",
  denmarkeast: "丹麦东部",
  switzerlandnorth: "瑞士北部",
  switzerlandwest: "瑞士西部",
  uaenorth: "阿联酋北部",
  qatarcentral: "卡塔尔中部",
  southafricanorth: "南非北部",
  eastasia: "东亚",
  southeastasia: "东南亚",
  japaneast: "日本东部",
  japanwest: "日本西部",
  koreacentral: "韩国中部",
  centralindia: "印度中部",
  southindia: "印度南部",
  jioindiawest: "印度西部（Jio）",
  australiaeast: "澳大利亚东部",
  australiasoutheast: "澳大利亚东南部",
  indonesiacentral: "印度尼西亚中部",
  malaysiawest: "马来西亚西部",
};

const UNIT_LABELS = {
  "1M": "每百万",
  "1K": "每千",
  "100": "每 100",
  "1": "每个",
  "1 Hour": "每小时",
  "1/Hour": "每小时",
  "1 Second": "每秒",
  "1/Day": "每天",
  "1/Month": "每月",
};

// Tokens after which the model name ends in the SKU, e.g. "5 mini pp cd Inp Gl" -> "5 mini".
const SKU_MARK = /\s(pp|cd|inp|input|opt|outp|output|gl|glbl|global|dz|dzone|regnl|rgnl|regional|batch|ft|ptu|cached|cchd|hstng|trng|dev|ep)(?=\s|$)/i;

const state = {
  items: [],     // all rows, with labels added
  product: "",   // product series chosen in the chips
  q: "",         // search text
  region: "",    // region code
  deploy: DEFAULT_DEPLOY, // pricing type used for the model cards
  tableDeploy: "", // pricing type filter for the SKU table
  cards: [],     // model groups shown as cards (and offered to the estimator)
  filtered: [],  // SKU rows shown in the table
  shown: 0,
};

const el = {
  q: document.getElementById("q"),
  chips: document.getElementById("chips"),
  region: document.getElementById("region"),
  seg: document.getElementById("seg"),
  reset: document.getElementById("reset"),
  cards: document.getElementById("cards"),
  modelLine: document.getElementById("model-line"),
  estimator: document.getElementById("estimator"),
  estModel: document.getElementById("est-model"),
  estIn: document.getElementById("est-in"),
  estOut: document.getElementById("est-out"),
  estCache: document.getElementById("est-cache"),
  estRate: document.getElementById("est-rate"),
  estUsd: document.getElementById("est-usd"),
  estCny: document.getElementById("est-cny"),
  estDetail: document.getElementById("est-detail"),
  allSku: document.getElementById("all-sku"),
  skuCount: document.getElementById("sku-count"),
  tableDeploy: document.getElementById("table-deploy"),
  rows: document.getElementById("rows"),
  more: document.getElementById("more"),
  updated: document.getElementById("updated"),
  count: document.getElementById("count"),
  resultLine: document.getElementById("result-line"),
  theme: document.getElementById("theme"),
  top: document.getElementById("top"),
  toast: document.getElementById("toast"),
};

const usd = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});
const cny = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Infer a deployment type from the SKU and meter names. Order matters: a "Data Zone"
// fine-tuning meter is classed as fine-tuning, so the specific checks run first.
function deployOf(item) {
  const text = `${item.sku} ${item.meter}`.toLowerCase();
  if (/provisioned|\bptu\b|throughput/.test(text)) return "预配";
  if (/batch/.test(text)) return "批处理";
  if (/(^|[\s\-_])(ft|dev ft)([\s\-_]|$)|fine|training|trng|hstng/.test(text)) return "微调";
  if (/data ?zone|dzone|\bdz\b/.test(text)) return "数据区";
  if (/regnl|regional|rgnl|\bEP\b/i.test(text)) return "区域";
  if (/glbl|\bgl\b|global/.test(text)) return "全球";
  return "其他";
}

// Infer the direction or token kind (input, output, cached input, training).
function kindOf(item) {
  const text = `${item.sku} ${item.meter}`.toLowerCase();
  if (/\bcd\b|cached|cchd/.test(text)) return "缓存输入";
  if (/training|trng/.test(text)) return "训练";
  if (/\bopt\b|outp|output/.test(text)) return "输出";
  if (/\binp\b|inp|input/.test(text)) return "输入";
  return "";
}

function prepare(raw) {
  return raw.map((item) => ({
    ...item,
    productLabel: PRODUCT_LABELS[item.product] || item.product,
    regionLabel: REGION_LABELS[item.region] || item.location || item.region,
    unitLabel: UNIT_LABELS[item.unit] || item.unit,
    deploy: deployOf(item),
    kind: kindOf(item),
  }));
}

// The model name is the SKU up to its first pricing marker.
function baseName(item) {
  const sku = String(item.sku || "").trim();
  const at = sku.search(SKU_MARK);
  const base = (at > 0 ? sku.slice(0, at) : sku).trim();
  return base || sku;
}

function displayName(item, base) {
  const isGpt = item.product.includes("GPT");
  return isGpt && /^\d/.test(base) ? `GPT-${base}` : base;
}

// Group 1M-token rows into one card per product + model.
function buildGroups(rows) {
  const map = new Map();
  for (const item of rows) {
    if (item.unit !== "1M" || !PRICE_KINDS.includes(item.kind)) continue;
    const base = baseName(item);
    const key = `${item.product}|${base}`;
    let group = map.get(key);
    if (!group) {
      group = {
        key,
        product: item.product,
        productLabel: item.productLabel,
        name: displayName(item, base),
        deploys: {},
        rows: [],
      };
      map.set(key, group);
    }
    group.rows.push(item);
    const prices = (group.deploys[item.deploy] ||= {});
    if (prices[item.kind] === undefined) prices[item.kind] = item.price;
  }
  return [...map.values()];
}

function fillSelect(select, options, firstLabel) {
  select.innerHTML = "";
  const first = document.createElement("option");
  first.value = "";
  first.textContent = firstLabel;
  select.appendChild(first);
  for (const [value, label] of options) {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label;
    select.appendChild(opt);
  }
}

function buildFilters(items) {
  const productCodes = [...new Set(items.map((i) => i.product))];
  el.chips.innerHTML = "";
  el.chips.appendChild(makeChip("", "全部"));
  for (const code of productCodes) {
    el.chips.appendChild(makeChip(code, CHIP_LABELS[code] || PRODUCT_LABELS[code] || code));
  }

  const regionCodes = [...new Set(items.map((i) => i.region))];
  const regions = regionCodes
    .map((code) => [code, REGION_LABELS[code] || code])
    .sort((a, b) => a[1].localeCompare(b[1], "zh-CN"));
  fillSelect(el.region, regions, "请选择区域");
  if (regionCodes.includes(DEFAULT_REGION)) state.region = DEFAULT_REGION;
  el.region.value = state.region;

  fillSelect(
    el.tableDeploy,
    [...DEPLOYS, "微调", "预配", "其他"].map((d) => [d, d]),
    "全部计价方式",
  );
}

function makeChip(value, label) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "chip";
  btn.dataset.value = value;
  btn.textContent = label;
  btn.setAttribute("aria-pressed", "false");
  btn.addEventListener("click", () => {
    state.product = value;
    render();
  });
  return btn;
}

function renderChips() {
  for (const chip of el.chips.querySelectorAll(".chip")) {
    chip.setAttribute("aria-pressed", String(chip.dataset.value === state.product));
  }
}

function renderSeg() {
  for (const btn of el.seg.querySelectorAll("button")) {
    btn.setAttribute("aria-checked", String(btn.dataset.deploy === state.deploy));
  }
}

// Filters shared by the cards and the table: product, region, search text.
function baseMatch(item) {
  if (state.product && item.product !== state.product) return false;
  if (state.region && item.region !== state.region) return false;
  if (state.q) {
    const hay = `${item.product} ${item.productLabel} ${item.sku} ${item.meter} ${item.regionLabel} ${item.kind}`.toLowerCase();
    if (!state.q.split(/\s+/).every((term) => hay.includes(term))) return false;
  }
  return true;
}

const PRODUCT_ORDER = Object.keys(PRODUCT_LABELS);

function renderCards() {
  if (!state.region) {
    state.cards = [];
    el.cards.innerHTML = `<p class="empty">请先在上方选择一个区域，即可查看该区域的模型价格。</p>`;
    el.modelLine.textContent = "";
    return;
  }

  const groups = buildGroups(state.items.filter(baseMatch))
    .filter((g) => {
      const p = g.deploys[state.deploy];
      return p && (p["输入"] !== undefined || p["输出"] !== undefined);
    })
    .sort((a, b) => {
      const pa = PRODUCT_ORDER.indexOf(a.product);
      const pb = PRODUCT_ORDER.indexOf(b.product);
      if (pa !== pb) return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb);
      return a.name.localeCompare(b.name, "en", { numeric: true });
    });

  state.cards = groups;
  el.cards.innerHTML = groups.length
    ? groups.map(cardHtml).join("")
    : `<p class="empty">该区域、该计价方式下暂无匹配的模型。可以清空筛选或换个关键词。</p>`;

  const regionName = REGION_LABELS[state.region] || state.region;
  el.modelLine.textContent = `${regionName} · ${state.deploy} · 共 ${groups.length} 个模型`;
}

function priceLine(label, value) {
  if (value === undefined) {
    return `<div class="price-row"><dt>${label}</dt><dd class="na">—</dd></div>`;
  }
  return `<div class="price-row"><dt>${label}</dt><dd>${escapeHtml(usd.format(value))}</dd></div>`;
}

function cardHtml(group) {
  const p = group.deploys[state.deploy] || {};
  const skuItems = group.rows.map((r) => `
    <li>
      <span class="sku-meta"><span class="tag">${escapeHtml(r.deploy)}</span>${r.kind ? `<span class="tag">${escapeHtml(r.kind)}</span>` : ""}</span>
      <code>${escapeHtml(r.sku)}</code>
      <span class="sku-price">${escapeHtml(usd.format(r.price))}</span>
      <button type="button" class="copy" data-copy="${escapeHtml(r.sku)}" aria-label="复制 ${escapeHtml(r.sku)}">复制</button>
    </li>`).join("");

  return `
    <article class="card" data-key="${escapeHtml(group.key)}">
      <header class="card-head">
        <span class="pill">${escapeHtml(group.productLabel)}</span>
        <h3>${escapeHtml(group.name)}</h3>
      </header>
      <dl class="prices">
        ${priceLine("输入", p["输入"])}
        ${priceLine("输出", p["输出"])}
        ${priceLine("缓存输入", p["缓存输入"])}
      </dl>
      <p class="unit">每百万 tokens</p>
      <footer class="card-foot">
        <button type="button" class="btn-small" data-est="${escapeHtml(group.key)}">用于估算</button>
        <details class="sku-details">
          <summary>SKU 明细（${group.rows.length}）</summary>
          <ul class="sku-list">${skuItems}</ul>
        </details>
      </footer>
    </article>`;
}

// ---------- 成本估算 ----------

function renderEstimatorOptions() {
  const current = el.estModel.value;
  el.estModel.innerHTML = "";
  if (state.cards.length === 0) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "暂无可估算的模型";
    el.estModel.appendChild(opt);
    return;
  }
  // One optgroup per product series keeps a long list easy to scan.
  const groups = new Map();
  for (const g of state.cards) {
    if (!groups.has(g.productLabel)) {
      const og = document.createElement("optgroup");
      og.label = g.productLabel;
      groups.set(g.productLabel, og);
      el.estModel.appendChild(og);
    }
    const opt = document.createElement("option");
    opt.value = g.key;
    opt.textContent = g.name;
    groups.get(g.productLabel).appendChild(opt);
  }
  el.estModel.value = state.cards.some((g) => g.key === current) ? current : state.cards[0].key;
}

function numberOr(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function renderEstimator() {
  renderEstimatorOptions();
  const group = state.cards.find((g) => g.key === el.estModel.value);
  const inWan = numberOr(el.estIn.value, 0);
  const outWan = numberOr(el.estOut.value, 0);
  const cachePct = Math.min(100, numberOr(el.estCache.value, 0));
  const rate = numberOr(el.estRate.value, 0);

  if (!group) {
    el.estUsd.textContent = "—";
    el.estCny.textContent = "";
    el.estDetail.innerHTML = `<li>请先选择一个有价格的模型。</li>`;
    return;
  }

  const p = group.deploys[state.deploy] || {};
  const pIn = p["输入"];
  const pOut = p["输出"];
  const pCache = p["缓存输入"];
  const share = pCache === undefined ? 0 : cachePct / 100;

  // Monthly volumes are entered in 万 tokens; 1 万 = 0.01 百万.
  const inBlended = pIn === undefined ? 0 : (1 - share) * pIn + share * (pCache ?? pIn);
  const inTotal = pIn === undefined ? 0 : (inWan / 100) * inBlended;
  const outTotal = pOut === undefined ? 0 : (outWan / 100) * pOut;
  const total = inTotal + outTotal;

  el.estUsd.textContent = usd.format(total);
  el.estCny.textContent = rate > 0 ? `≈ ${cny.format(total * rate)}` : "填写汇率可显示人民币";

  const lines = [];
  lines.push(`<li><span>输入费用</span><span>${pIn === undefined ? "该计价方式无输入价" : usd.format(inTotal)}</span></li>`);
  if (share > 0 && pCache === undefined) {
    lines.push(`<li class="est-hint"><span>提示</span><span>该模型没有缓存输入价，缓存比例未计入折扣。</span></li>`);
  } else if (share > 0) {
    lines.push(`<li><span>其中缓存部分</span><span>按 ${usd.format(pCache)} 计</span></li>`);
  }
  lines.push(`<li><span>输出费用</span><span>${pOut === undefined ? "该计价方式无输出价" : usd.format(outTotal)}</span></li>`);
  el.estDetail.innerHTML = lines.join("");
}

// ---------- SKU 明细表 ----------

function rowHtml(item) {
  const tags = [item.deploy, item.kind].filter(Boolean)
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
  const sku = escapeHtml(item.sku);
  return `<tr>
    <td data-label="产品系列">${escapeHtml(item.productLabel)}</td>
    <td class="raw" data-label="模型 / SKU"><span class="sku-line"><span>${sku}</span><button type="button" class="copy" data-copy="${sku}" aria-label="复制 ${sku}">复制</button></span></td>
    <td class="raw" data-label="计量项">${escapeHtml(item.meter)}</td>
    <td data-label="标签">${tags}</td>
    <td class="num" data-label="价格（USD）"><span class="price">${escapeHtml(usd.format(item.price))}</span></td>
    <td data-label="计价单位">${escapeHtml(item.unitLabel)}</td>
    <td data-label="区域">${escapeHtml(item.regionLabel)}</td>
    <td class="nowrap" data-label="生效日期">${escapeHtml(item.effective)}</td>
  </tr>`;
}

function renderTable() {
  state.filtered = state.items.filter(
    (item) => baseMatch(item) && (!state.tableDeploy || item.deploy === state.tableDeploy),
  );
  state.shown = 0;
  el.rows.innerHTML = "";
  renderMore();
  updateResultLine();
  el.skuCount.textContent = `${state.filtered.length} 条`;
}

function renderMore() {
  const next = state.filtered.slice(state.shown, state.shown + PAGE);
  el.rows.insertAdjacentHTML("beforeend", next.map(rowHtml).join(""));
  state.shown += next.length;
  const left = state.filtered.length - state.shown;
  el.more.hidden = left <= 0;
  el.more.textContent = `显示更多（剩余 ${left} 条）`;
}

function updateResultLine() {
  if (state.filtered.length === 0) {
    el.resultLine.textContent = "没有符合条件的价格。可以清空筛选或换个关键词。";
    return;
  }
  el.resultLine.textContent = `符合条件 ${state.filtered.length} 条，已显示 ${state.shown} 条。`;
}

function render() {
  renderChips();
  renderSeg();
  renderCards();
  renderEstimator();
  renderTable();
}

function formatUpdated(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "未知";
  const text = date.toLocaleString("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${text}（北京时间）`;
}

async function load() {
  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    state.items = prepare(data.items || []);
    el.updated.textContent = formatUpdated(data.updated_at);
    el.count.textContent = `${state.items.length} 条`;
    buildFilters(state.items);
    restoreRate();
    render();
  } catch (error) {
    el.updated.textContent = "加载失败";
    // Browsers block fetch() on file:// pages, so a double-clicked index.html cannot read the data.
    el.modelLine.textContent = location.protocol === "file:"
      ? "直接双击打开无法读取价格数据。请在 pricing 目录运行 python -m http.server 8000，然后访问 http://localhost:8000"
      : `无法读取 ${DATA_URL}：${error.message}`;
  }
}

// ---------- 交互 ----------

let toastTimer = null;
function showToast(text) {
  el.toast.textContent = text;
  el.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.toast.classList.remove("show"), 1600);
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      // Fallback for non-secure contexts (e.g. file:// or plain http).
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast("已复制：" + text);
  } catch (error) {
    showToast("复制失败，请手动选择文本");
  }
}

document.addEventListener("click", (event) => {
  const copy = event.target.closest(".copy");
  if (copy) {
    copyText(copy.dataset.copy);
    return;
  }
  const est = event.target.closest("[data-est]");
  if (est) {
    el.estModel.value = est.dataset.est;
    renderEstimator();
    showToast("已带入该模型，可在右侧估算费用");
    if (window.innerWidth < 1000) {
      el.estimator.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
});

let timer = null;
el.q.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    state.q = el.q.value.trim().toLowerCase();
    render();
  }, 150);
});

el.region.addEventListener("change", () => {
  state.region = el.region.value;
  render();
});

el.seg.addEventListener("click", (event) => {
  const btn = event.target.closest("button[data-deploy]");
  if (!btn) return;
  state.deploy = btn.dataset.deploy;
  render();
});

el.tableDeploy.addEventListener("change", () => {
  state.tableDeploy = el.tableDeploy.value;
  renderTable();
});

el.reset.addEventListener("click", () => {
  el.q.value = "";
  state.q = "";
  state.product = "";
  state.region = DEFAULT_REGION;
  el.region.value = state.region;
  state.deploy = DEFAULT_DEPLOY;
  state.tableDeploy = "";
  el.tableDeploy.value = "";
  render();
});

el.more.addEventListener("click", renderMore);

for (const input of [el.estModel, el.estIn, el.estOut, el.estCache]) {
  input.addEventListener("input", renderEstimator);
  input.addEventListener("change", renderEstimator);
}

// The exchange rate is typed by the user and kept in this browser only.
function restoreRate() {
  try {
    const saved = localStorage.getItem(FX_KEY);
    if (saved) el.estRate.value = saved;
  } catch (e) {}
}
el.estRate.addEventListener("input", () => {
  try { localStorage.setItem(FX_KEY, el.estRate.value); } catch (e) {}
  renderEstimator();
});

// Theme: a manual choice is saved; otherwise the system setting is followed.
function isDarkNow() {
  const manual = document.documentElement.dataset.theme;
  if (manual) return manual === "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
el.theme.addEventListener("click", () => {
  const next = isDarkNow() ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("pricing-theme", next); } catch (e) {}
});

// Back-to-top button appears after scrolling down.
window.addEventListener("scroll", () => {
  el.top.hidden = window.scrollY < 600;
}, { passive: true });
el.top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

load();
