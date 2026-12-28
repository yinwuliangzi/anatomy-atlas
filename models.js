(() => {
  "use strict";

  const MODELS = window.ANATOMY_MODELS;
  const CHUNKS = window.ANATOMY_CHUNKS;
  const ANAT = window.ANATOMY_DATA;
  if (!MODELS || !CHUNKS || !Array.isArray(MODELS.models)) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="empty">模型数据没有加载成功。</div>');
    return;
  }

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  const CHUNK_BY_ID = new Map(CHUNKS.chunks.map(c => [c.id, c]));
  const qCount = chunk => chunk ? chunk.questions.length : 0;
  const modelChunks = model => (model.chunks || []).map(id => CHUNK_BY_ID.get(id)).filter(Boolean);
  const modelQuestionCount = model => modelChunks(model).reduce((sum, c) => sum + qCount(c), 0);
  const state = { system: "all" };
  const SYSTEMS = [...new Set(MODELS.models.map(m => m.system))];

  function renderFilter() {
    const counts = {};
    MODELS.models.forEach(m => { counts[m.system] = (counts[m.system] || 0) + 1; });
    $("#modelFilter").innerHTML =
      `<button class="chip active" type="button" data-msystem="all">全部模型</button>` +
      SYSTEMS.map(s => `<button class="chip" type="button" data-msystem="${esc(s)}">${esc(s)} <span>${counts[s] || 0}</span></button>`).join("");
  }

  function figureHtml(im) {
    return `<button class="model-figure" type="button" data-lightbox-src="${esc(im.src)}" data-lightbox-caption="${esc(im.caption || im.alt || "")}">` +
      `<img src="${esc(im.src)}" alt="${esc(im.alt || "")}" loading="eager">` +
      `<span class="fig-caption">${esc(im.caption || "")}</span>` +
    `</button>`;
  }

  function chunkChips(model) {
    return modelChunks(model).map(c =>
      `<a class="chunk-chip" href="chunks.html#chunk-${esc(c.id)}" title="${esc(c.title)}"><b>${esc(c.id)}</b><span>${qCount(c)}题</span></a>`
    ).join("");
  }

  function transferHtml(t) {
    if (!t) return "";
    const opts = Object.keys(t.options || {}).map(k =>
      `<li><b>${esc(k)}.</b> ${esc(t.options[k])}</li>`
    ).join("");
    return `<div class="transfer-box">` +
      `<div class="transfer-head">学习内新例 · 不是独立验证材料</div>` +
      `<p class="transfer-q">${esc(t.q)}</p>` +
      `<ul class="transfer-options">${opts}</ul>` +
      `<details><summary>先自己选，点开看答案与解释</summary>` +
      `<div class="transfer-answer"><b>答案：${esc(t.answer)}</b>　${esc(t.explanation || "")}</div>` +
      `</details>` +
    `</div>`;
  }

  function judgeHtml(model) {
    const rows = (model.judge || []).map(([label, text]) =>
      `<div class="judge-row"><b>${esc(label)}</b><span>${esc(text)}</span></div>`
    ).join("");
    return rows ? `<div class="model-judge"><h4>判联拆解</h4>${rows}</div>` : "";
  }

  function systemHtml(model) {
    if (!model.system_ask) return "";
    return `<div class="model-system">` +
      `<h4>系统挂接</h4>` +
      `<p class="system-ask">${esc(model.system_ask)}</p>` +
      `<div class="system-branches">` +
        `<span><b>同化</b> 旧模型能解释，新术语挂上去</span>` +
        `<span><b>顺应</b> 旧模型解释不了，且旧模型本身要改</span>` +
        `<span><b>补零件</b> 方向对，只缺一个条件</span>` +
      `</div>` +
    `</div>`;
  }

  function languageHtml(model) {
    const terms = (model.terms || []).map(t => `「${esc(t)}」`).join("");
    if (!terms) return "";
    return `<div class="model-language"><h4>语言路径</h4>` +
      `<p><b>符号 → 含义</b>：看到 ${terms}，不看图说出其位置、关系或功能。</p>` +
      `<p><b>图 / 含义 → 符号</b>：遮住名称，用图或功能描述说出这些术语。</p>` +
    `</div>`;
  }

  function modelCard(model) {
    const figures = (model.images || []).map(figureHtml).join("");
    const examples = (model.examples || []).map(x => `<li>${esc(x)}</li>`).join("");
    const rules = (model.rules || []).map(x => `<li>${esc(x)}</li>`).join("");
    const chunkCount = modelChunks(model).length;
    return `<article class="model-card" id="model-${esc(model.id)}" data-system="${esc(model.system)}">` +
      `<header class="model-head">` +
        `<div class="model-id">${esc(model.id)}</div>` +
        `<div class="model-heading"><h3>${esc(model.title)}</h3>` +
          `<div class="model-meta"><span class="tag">${esc(model.system)}</span><span>模型层 · 渐构</span></div>` +
        `</div>` +
        `<div class="model-count">${chunkCount} 组块<br>${modelQuestionCount(model)} 题</div>` +
      `</header>` +
      `<p class="model-lead">${esc(model.lead)}</p>` +
      `<div class="model-io"><b>输入 / 输出</b>${esc(model.io)}</div>` +
      `<div class="model-figures" data-count="${(model.images || []).length}">${figures}</div>` +
      `<div class="model-observe"><h4>三例先看</h4><p class="observe-prompt">先别看规则：这三个例子有什么共同的结构关系？</p><ul>${examples}</ul></div>` +
      `<div class="model-grid">` +
        `<div class="model-rules"><h4>模型规则</h4><ul>${rules}</ul></div>` +
        `<div class="model-note contrast"><h4>对比 / 反例</h4><p>${esc(model.contrast || "")}</p></div>` +
      `</div>` +
      transferHtml(model.transfer) +
      `<div class="model-training">` +
        judgeHtml(model) +
        systemHtml(model) +
        languageHtml(model) +
      `</div>` +
      `<details class="model-memory"><summary>记忆层：${chunkCount} 个组块 · ${modelQuestionCount(model)} 题（点击展开）</summary>` +
        `<div class="chunk-chips">${chunkChips(model)}</div>` +
      `</details>` +
    `</article>`;
  }

  function renderModels() {
    $("#modelList").innerHTML = MODELS.models.map(modelCard).join("");
  }

  function applyFilter() {
    $$(".model-card").forEach(card => {
      card.hidden = state.system !== "all" && card.dataset.system !== state.system;
    });
    const visible = MODELS.models.filter(m => state.system === "all" || m.system === state.system);
    const q = visible.reduce((sum, m) => sum + modelQuestionCount(m), 0);
    $("#modelResultCount").textContent = `显示 ${visible.length} / ${MODELS.models.length} 个模型 · ${q} 题`;
  }

  function bind() {
    $("#modelFilter").addEventListener("click", e => {
      const btn = e.target.closest("[data-msystem]");
      if (!btn) return;
      state.system = btn.dataset.msystem;
      $$("#modelFilter [data-msystem]").forEach(b => b.classList.toggle("active", b === btn));
      applyFilter();
    });

    const lightbox = $("#lightbox");
    const lightboxImg = $("#lightboxImg");
    const lightboxCaption = $("#lightboxCaption");
    const closeLightbox = () => { lightbox.hidden = true; lightboxImg.src = ""; };
    $("#modelList").addEventListener("click", e => {
      const btn = e.target.closest("[data-lightbox-src]");
      if (!btn) return;
      lightboxImg.src = btn.dataset.lightboxSrc;
      lightboxImg.alt = btn.querySelector("img")?.alt || "";
      lightboxCaption.textContent = btn.dataset.lightboxCaption || "";
      lightbox.hidden = false;
    });
    $("#lightboxClose").addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });

    if (new URLSearchParams(location.search).has("print")) {
      document.body.classList.add("print-mode");
      $$("details").forEach(d => { d.open = true; });
    }
  }

  function init() {
    renderFilter();
    renderModels();
    bind();
    applyFilter();
  }

  init();
})();
