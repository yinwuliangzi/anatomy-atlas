(() => {
  "use strict";

  const DATA = window.SUBJECTIVE_DATA;
  if (!DATA || !Array.isArray(DATA.questions)) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="empty">主观题数据没有加载成功。</div>');
    return;
  }

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  const QS = DATA.questions;
  const BY_ID = new Map(QS.map(q => [q.id, q]));
  const AM_BY_ID = new Map(DATA.answerModels.map(a => [a.id, a]));
  const TYPES = ["名词解释", "简答题", "论述题"];
  const SYSTEMS = ["运动系统", "呼吸系统", "脉管系统", "神经系统"];
  const KEY = "anatomy-subjective-v1";
  const state = { type: "all", system: "all", model: "all", query: "", onlyUnmastered: false, blind: false };
  const store = { status: {} };

  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.status) store.status = parsed.status;
    }
  } catch (_) {}

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) {}
  };
  const statusOf = id => store.status[id] || "new";
  const hash = q => [q.q, q.a, q.keywords.join(" "), q.type, q.system, q.id, q.answerModel].join(" ").toLowerCase();
  const matches = q => {
    if (state.type !== "all" && q.type !== state.type) return false;
    if (state.system !== "all" && q.system !== state.system) return false;
    if (state.model !== "all" && q.answerModel !== state.model) return false;
    if (state.onlyUnmastered && statusOf(q.id) === "mastered") return false;
    const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return tokens.every(t => hash(q).includes(t));
  };
  const typeLabel = t => t === "名词解释" ? "名词解释" : (t === "简答题" ? "简答" : "论述");

  function renderAnswerModels() {
    $("#answerModels").innerHTML = DATA.answerModels.map(model => {
      const examples = (model.examples || []).map(id => {
        const q = BY_ID.get(id);
        return q ? `<li><a href="#subj-${esc(q.id)}">${esc(q.id)}　${esc(q.q)}</a></li>` : "";
      }).join("");
      return `<article class="answer-model" id="am-${esc(model.id)}">` +
        `<header class="answer-model-head"><span class="am-id">${esc(model.id)}</span><h3>${esc(model.title)}</h3></header>` +
        `<div class="answer-model-image"><button type="button" data-subj-lightbox-src="${esc(model.image)}" data-subj-lightbox-caption="${esc(model.imageCaption || "")}">` +
          `<img src="${esc(model.image)}" alt="${esc(model.title)}" loading="eager"><span class="am-image-caption">${esc(model.imageCaption || "")}</span>` +
        `</button></div>` +
        `<h4 class="am-section-title">三例先看</h4><ol class="am-examples">${examples}</ol>` +
        `<div class="am-formula"><b>答题公式</b>　${esc(model.formula)}</div>` +
        `<p class="am-use">适用：${esc(model.use)}</p>` +
        `<p class="am-contrast"><b>易错对照</b>　${esc(model.contrast)}</p>` +
      `</article>`;
    }).join("");
  }

  function questionImages(q) {
    return (q.images || []).map(im =>
      `<div class="subj-memory-image"><button type="button" data-subj-lightbox-src="${esc(im.src)}" data-subj-lightbox-caption="${esc(im.caption || "")}">` +
        `<img src="${esc(im.src)}" alt="${esc(im.caption || q.q)}" loading="eager">` +
        `<span class="subj-image-caption">${esc(im.caption || "")}</span>` +
      `</button></div>`
    ).join("");
  }

  function questionCard(q) {
    const status = statusOf(q.id);
    const kw = q.keywords.map(x => `<span>${esc(x)}</span>`).join("");
    const am = AM_BY_ID.get(q.answerModel);
    const models = (q.anatomyModels || []).map(id =>
      `<a href="models.html#model-${esc(id)}">${esc(id)}</a>`
    ).join("、");
    const compare = ["L06", "L07", "L08"].includes(q.id)
      ? `<a class="subj-compare-link" href="#nerve-compare">看神经横向对比</a>` : "";
    return `<article class="subj-card${status === "mastered" ? " is-mastered" : ""}" id="subj-${esc(q.id)}" data-id="${esc(q.id)}" data-type="${esc(q.type)}" data-system="${esc(q.system)}" data-model="${esc(q.answerModel)}" data-status="${esc(status)}">` +
      `<div class="subj-card-head"><span class="subj-id">${esc(q.id)}</span><span class="tag">${esc(typeLabel(q.type))}</span><span class="tag">${esc(q.system)}</span><span class="subj-status">${status === "mastered" ? "已掌握" : status === "learning" ? "再练" : "未练"}</span></div>` +
      `<p class="subj-q">${esc(q.q)}</p>` +
      questionImages(q) +
      `<div class="subj-keywords"><b>关键词</b>${kw}</div>` +
      `<details class="subj-answer"><summary>展开标准答案</summary><div class="subj-answer-body">${esc(q.a)}</div></details>` +
      `<div class="subj-actions">` +
        `<button type="button" data-mark="learning" data-id="${esc(q.id)}">再练</button>` +
        `<button type="button" data-mark="mastered" data-id="${esc(q.id)}">会了</button>` +
        `<span class="subj-related">答题模型 ${esc(am ? am.title : q.answerModel)}${models ? ` · 解剖模型 ${models}` : ""}</span>` +
      `</div>` +
      (compare ? `<div class="subj-compare-row">${compare}</div>` : "") +
    `</article>`;
  }

  function renderQuestionList() {
    $("#subjList").innerHTML = QS.map(questionCard).join("");
  }

  function renderComparison() {
    const c = DATA.comparison;
    if (!c) return;
    const head = c.columns.map(x => `<th>${esc(x)}</th>`).join("");
    const rows = c.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("");
    $("#nerveCompare").innerHTML =
      `<div class="table-scroll"><table class="nerve-compare">` +
        `<thead><tr>${head}</tr></thead><tbody>${rows}</tbody>` +
      `</table></div>` +
      `<p class="compare-memory"><b>记忆钩子</b>${esc(c.memory || "")}</p>`;
  }

  function renderChips() {
    const counts = {};
    QS.forEach(q => { counts[q.type] = (counts[q.type] || 0) + 1; });
    $("#typeChips").innerHTML =
      `<button class="chip active" type="button" data-stype="all">全部题型 <span>${QS.length}</span></button>` +
      TYPES.map(t => `<button class="chip" type="button" data-stype="${esc(t)}">${esc(typeLabel(t))} <span>${counts[t] || 0}</span></button>`).join("");
    const scounts = {};
    QS.forEach(q => { scounts[q.system] = (scounts[q.system] || 0) + 1; });
    $("#systemChips").innerHTML =
      `<button class="chip active" type="button" data-ssystem="all">全部系统</button>` +
      SYSTEMS.map(s => `<button class="chip" type="button" data-ssystem="${esc(s)}">${esc(s)} <span>${scounts[s] || 0}</span></button>`).join("");
    $("#answerModelSelect").innerHTML =
      `<option value="all">全部答题模型</option>` +
      DATA.answerModels.map(a => `<option value="${esc(a.id)}">${esc(a.id)} · ${esc(a.title)}</option>`).join("");
  }

  function applyFilter() {
    $$(".subj-card").forEach(card => { card.hidden = !matches(BY_ID.get(card.dataset.id)); });
    const visible = QS.filter(matches);
    $("#subjResultCount").textContent = `显示 ${visible.length} / ${QS.length} 题`;
    const mastered = QS.filter(q => statusOf(q.id) === "mastered").length;
    $("#subjMastery").textContent = `已掌握 ${mastered} / ${QS.length}`;
    if (!visible.length) {
      if (!$("#subjEmpty")) {
        const empty = document.createElement("div");
        empty.id = "subjEmpty";
        empty.className = "subj-empty";
        empty.textContent = "没有匹配的题目。换一个筛选条件或清空搜索。";
        $("#subjList").appendChild(empty);
      }
    } else {
      const empty = $("#subjEmpty");
      if (empty) empty.remove();
    }
  }

  function setMark(id, mark) {
    store.status[id] = mark;
    save();
    applyFilter();
  }

  function updateStatusDisplay() {
    // applyFilter enough; card status rendered only on initial render
    // re-render card status labels without rebuilding answers/scroll state
    $$(".subj-card").forEach(card => {
      const id = card.dataset.id;
      const status = statusOf(id);
      card.dataset.status = status;
      card.classList.toggle("is-mastered", status === "mastered");
      const label = $(".subj-status", card);
      if (label) label.textContent = status === "mastered" ? "已掌握" : status === "learning" ? "再练" : "未练";
    });
  }

  function bind() {
    $("#typeChips").addEventListener("click", e => {
      const btn = e.target.closest("[data-stype]");
      if (!btn) return;
      state.type = btn.dataset.stype;
      $$("#typeChips [data-stype]").forEach(b => b.classList.toggle("active", b === btn));
      applyFilter();
    });
    $("#systemChips").addEventListener("click", e => {
      const btn = e.target.closest("[data-ssystem]");
      if (!btn) return;
      state.system = btn.dataset.ssystem;
      $$("#systemChips [data-ssystem]").forEach(b => b.classList.toggle("active", b === btn));
      applyFilter();
    });
    $("#answerModelSelect").addEventListener("change", e => {
      state.model = e.target.value;
      applyFilter();
    });
    let timer = null;
    $("#subjSearch").addEventListener("input", e => {
      clearTimeout(timer);
      timer = setTimeout(() => { state.query = e.target.value; applyFilter(); }, 120);
    });
    $("#onlyUnmastered").addEventListener("click", e => {
      state.onlyUnmastered = !state.onlyUnmastered;
      e.currentTarget.setAttribute("aria-pressed", String(state.onlyUnmastered));
      e.currentTarget.classList.toggle("active", state.onlyUnmastered);
      applyFilter();
    });
    $("#blindBtn").addEventListener("click", e => {
      state.blind = !state.blind;
      document.body.classList.toggle("subj-blind", state.blind);
      e.currentTarget.setAttribute("aria-pressed", String(state.blind));
      e.currentTarget.textContent = state.blind ? "退出盲答" : "盲答模式";
      $("#blindBanner").hidden = !state.blind;
      if (state.blind) $$(".subj-answer").forEach(d => { d.open = false; });
    });
    $("#randomBtn").addEventListener("click", () => {
      const visible = QS.filter(matches);
      if (!visible.length) return;
      const pick = visible[Math.floor(Math.random() * visible.length)];
      const card = document.getElementById(`subj-${pick.id}`);
      if (!card) return;
      card.classList.add("is-focus");
      setTimeout(() => card.classList.remove("is-focus"), 1800);
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      if (!state.blind) {
        const answer = $(".subj-answer", card);
        if (answer) answer.open = true;
      }
    });
    $("#subjList").addEventListener("click", e => {
      const btn = e.target.closest("[data-mark]");
      if (!btn) return;
      setMark(btn.dataset.id, btn.dataset.mark);
      updateStatusDisplay();
      applyFilter();
    });
    const lightbox = $("#subjLightbox");
    const lightboxImg = $("#subjLightboxImg");
    const lightboxCaption = $("#subjLightboxCaption");
    const close = () => { lightbox.hidden = true; lightboxImg.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="; };
    const handleLightbox = e => {
      const btn = e.target.closest("[data-subj-lightbox-src]");
      if (!btn) return;
      lightboxImg.src = btn.dataset.subjLightboxSrc;
      lightboxCaption.textContent = btn.dataset.subjLightboxCaption || "";
      lightbox.hidden = false;
    };
    $("#answerModels").addEventListener("click", handleLightbox);
    $("#subjList").addEventListener("click", handleLightbox);
    $("#subjLightboxClose").addEventListener("click", close);
    lightbox.addEventListener("click", e => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !lightbox.hidden) close(); });
  }

  function init() {
    renderAnswerModels();
    renderChips();
    renderQuestionList();
    renderComparison();
    bind();
    applyFilter();
  }

  init();
})();
