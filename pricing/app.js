// Azure OpenAI price lookup: plain JS, no build step.
// Data: data/prices.json (written daily by scripts/fetch_azure_prices.py).

// Optional reference rate for a CNY column. Official prices are USD only, so this
// stays null (column hidden) until you set a rate. It is not an official quote.
const CNY_PER_USD = null;

const DATA_URL = "data/prices.json";
const PAGE = 200;
const DEFAULT_REGION = "eastus2";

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

const DEPLOY_ORDER = ["全球", "数据区", "区域", "批处理", "微调", "预配", "其他"];

const state = {
  items: [],
  filtered: [],
  shown: 0,
};

const el = {
  q: document.getElementById("q"),
  product: document.getElementById("product"),
  region: document.getElementById("region"),
  deploy: document.getElementById("deploy"),
  reset: document.getElementById("reset"),
  rows: document.getElementById("rows"),
  more: document.getElementById("more"),
  updated: document.getElementById("updated"),
  count: document.getElementById("count"),
  resultLine: document.getElementById("result-line"),
  chips: document.getElementById("chips"),
  theme: document.getElementById("theme"),
  top: document.getElementById("top"),
  toast: document.getElementById("toast"),
};

const usd = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});
const cny = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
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
  if (/glbl|global/.test(text)) return "全球";
  return "其他";
}

// Infer the direction or token kind (input, output, cached input, training).
function kindOf(item) {
  const text = `${item.sku} ${item.meter}`.toLowerCase();
  if (/cached|cchd/.test(text)) return "缓存输入";
  if (/training|trng/.test(text)) return "训练";
  if (/outp|output/.test(text)) return "输出";
  if (/inp|input/.test(text)) return "输入";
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
  const products = productCodes.map((p) => [p, PRODUCT_LABELS[p] || p]);
  fillSelect(el.product, products, "全部产品系列");

  // Quick-filter chips: "全部" first, then one chip per product series present in the data.
  el.chips.innerHTML = "";
  el.chips.appendChild(makeChip("", "全部"));
  for (const code of productCodes) {
    el.chips.appendChild(makeChip(code, CHIP_LABELS[code] || PRODUCT_LABELS[code] || code));
  }

  const regionCodes = [...new Set(items.map((i) => i.region))];
  const regions = regionCodes
    .map((code) => [code, REGION_LABELS[code] || code])
    .sort((a, b) => a[1].localeCompare(b[1], "zh-CN"));
  fillSelect(el.region, regions, "全部区域");
  if (regionCodes.includes(DEFAULT_REGION)) el.region.value = DEFAULT_REGION;

  fillSelect(
    el.deploy,
    DEPLOY_ORDER.map((d) => [d, d]),
    "全部部署方式",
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
    el.product.value = value;
    applyFilters();
  });
  return btn;
}

function syncChips() {
  for (const chip of el.chips.querySelectorAll(".chip")) {
    chip.setAttribute("aria-pressed", String(chip.dataset.value === el.product.value));
  }
}

function applyFilters() {
  const q = el.q.value.trim().toLowerCase();
  const product = el.product.value;
  const region = el.region.value;
  const deploy = el.deploy.value;

  state.filtered = state.items.filter((item) => {
    if (product && item.product !== product) return false;
    if (region && item.region !== region) return false;
    if (deploy && item.deploy !== deploy) return false;
    if (q) {
      const hay = `${item.product} ${item.productLabel} ${item.sku} ${item.meter} ${item.regionLabel} ${item.kind}`.toLowerCase();
      if (!q.split(/\s+/).every((term) => hay.includes(term))) return false;
    }
    return true;
  });
  state.shown = 0;
  el.rows.innerHTML = "";
  syncChips();
  renderMore();
  updateResultLine();
}

// Each cell carries data-label so the card layout on small screens can show it.
function rowHtml(item) {
  const tags = [item.deploy, item.kind].filter(Boolean)
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
  let price = `<span class="price">${escapeHtml(usd.format(item.price))}</span>`;
  if (CNY_PER_USD) {
    price += `<span class="cny">≈ ${escapeHtml(cny.format(item.price * CNY_PER_USD))}（参考）</span>`;
  }
  const sku = escapeHtml(item.sku);
  return `<tr>
    <td data-label="产品系列">${escapeHtml(item.productLabel)}</td>
    <td class="raw" data-label="模型 / SKU"><span class="sku-line"><span>${sku}</span><button type="button" class="copy" data-copy="${sku}" aria-label="复制 ${sku}">复制</button></span></td>
    <td class="raw" data-label="计量项">${escapeHtml(item.meter)}</td>
    <td data-label="标签">${tags}</td>
    <td class="num" data-label="价格（USD）">${price}</td>
    <td data-label="计价单位">${escapeHtml(item.unitLabel)}</td>
    <td data-label="区域">${escapeHtml(item.regionLabel)}</td>
    <td class="nowrap" data-label="生效日期">${escapeHtml(item.effective)}</td>
  </tr>`;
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
    applyFilters();
  } catch (error) {
    el.updated.textContent = "加载失败";
    el.resultLine.textContent = `无法读取 ${DATA_URL}：${error.message}`;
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

el.rows.addEventListener("click", (event) => {
  const btn = event.target.closest(".copy");
  if (btn) copyText(btn.dataset.copy);
});

let timer = null;
el.q.addEventListener("input", () => {
  clearTimeout(timer);
  timer = setTimeout(applyFilters, 150);
});
for (const select of [el.product, el.region, el.deploy]) {
  select.addEventListener("change", applyFilters);
}
el.reset.addEventListener("click", () => {
  el.q.value = "";
  el.product.value = "";
  el.region.value = regionDefault();
  el.deploy.value = "";
  applyFilters();
});
el.more.addEventListener("click", renderMore);

function regionDefault() {
  return [...el.region.options].some((o) => o.value === DEFAULT_REGION) ? DEFAULT_REGION : "";
}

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
