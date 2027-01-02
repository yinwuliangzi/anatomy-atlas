(() => {
  "use strict";
  const DATA = window.TASK1_DATA;
  const MODELS = window.TASK1_MODELS;
  if (!DATA || !MODELS) return;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const tasks = DATA.tasks;
  const byId = new Map(tasks.map(t => [t.id, t]));
  const state = { type: "all", level: "all", hide: false, timer: null, seconds: 20 * 60, running: false };

  function taskLink(id, withTitle = false) {
    const t = byId.get(id);
    if (!t) return "";
    return `<a href="#task-${esc(id)}">${esc(id)}${withTitle ? "　" + esc(t.title) : ""}</a>`;
  }

  function modelCard(m) {
    const examples = (m.examples || []).map(id => `<li>${taskLink(id, true)}</li>`).join("");
    const extra = m.extraExample ? `<p class="model-extra"><b>补充例</b>${esc(m.extraExample)}</p>` : "";
    const judge = (m.judge || []).map((x, i) => `<p><b>0${i + 1}</b>${esc(x)}</p>`).join("");
    return `<article class="model-card" id="model-${esc(m.id)}">` +
      `<header class="model-head"><span class="model-id">${esc(m.id)}</span><h3>${esc(m.title)}</h3></header>` +
      `<div class="model-body">` +
        `<figure class="model-figure"><button type="button" data-lightbox-src="${esc(m.image)}" data-lightbox-caption="${esc(m.imageCaption || "")}"><img src="${esc(m.image)}" alt="${esc(m.title)}" loading="lazy"><figcaption>${esc(m.imageCaption || "")}</figcaption></button></figure>` +
        `<div><h4 class="mono small-head">三例先看</h4><ol class="model-examples">${examples}</ol>${extra}` +
          `<div class="model-formula"><b>答题公式</b>　${esc(m.formula)}</div>` +
          `<p class="model-query"><b>适用</b>　${esc(m.use)}</p>` +
          `<p class="model-query"><b>易错</b>　${esc(m.contrast)}</p>` +
        `</div>` +
      `</div>` +
      `<div class="model-judge">${judge}<p><b>自问</b>　${esc(m.systemAsk || "")}</p></div>` +
    `</article>`;
  }

  function renderModels() {
    $("#modelList").innerHTML = MODELS.models.map(modelCard).join("");
  }

  function taskCard(t) {
    const plan = (t.plan || []).map(x => `<li>${esc(x)}</li>`).join("");
    const langs = (t.language || []).map(x => `<span>${esc(x)}</span>`).join("");
    const features = (t.keyFeatures || []).map(x => `<li>${esc(x)}</li>`).join("");
    return `<article class="task-card" id="task-${esc(t.id)}" data-id="${esc(t.id)}" data-type="${esc(t.type)}" data-level="${esc(t.level)}">` +
      `<header class="task-card-head"><span class="task-id">${esc(t.id)}</span><span class="tag red">${esc(t.level)} · U${esc(t.unit)}</span><span class="tag">${esc(t.type)}</span><span class="tag">${esc(t.taskForm)}</span><span class="task-title">${esc(t.title)}</span></header>` +
      `<div class="task-main">` +
        `<figure class="task-figure"><button type="button" data-lightbox-src="${esc(t.image)}" data-lightbox-caption="${esc(t.source)}"><img src="${esc(t.image)}" alt="${esc(t.title)}" loading="lazy"><figcaption>点击放大 · ${esc(t.source)}</figcaption></button></figure>` +
        `<div class="task-copy">` +
          `<p class="prompt">${esc(t.prompt)}</p>` +
          `<div class="task-meta"><span>时态：${esc(t.tenses)}</span><span>数据/单位：${esc(t.units)}</span></div>` +
          `<details class="task-details"><summary>先写，再看：审题 / 结构 / 范文</summary>` +
            `<h4>OVERVIEW</h4><p>${esc(t.overview)}</p>` +
            `<h4>结构</h4><ol>${plan}</ol>` +
            `<h4>关键特征</h4><ul class="task-features">${features}</ul>` +
            `<h4>官方示范答案（${esc(t.wordCount)} words）</h4><div class="answer-box">${esc(t.answer)}</div>` +
            `<p class="official">${esc(t.source)}</p>` +
            `<h4>可迁移语言</h4><div class="language-tags">${langs}</div>` +
            `<div class="pitfall"><b>易错</b>　${esc(t.pitfall)}</div>` +
          `</details>` +
        `</div>` +
      `</div>` +
    `</article>`;
  }

  function renderTasks() {
    $("#taskList").innerHTML = tasks.map(taskCard).join("");
  }

  function renderFilters() {
    const types = ["数据图", "地图", "流程图"];
    const levels = ["Level 1", "Level 2"];
    $("#typeChips").innerHTML = `<button class="chip active" data-type="all" type="button">全部题型</button>` +
      types.map(t => `<button class="chip" data-type="${esc(t)}" type="button">${esc(t)}</button>`).join("");
    $("#levelChips").innerHTML = `<button class="chip active" data-level="all" type="button">全部级别</button>` +
      levels.map(l => `<button class="chip" data-level="${esc(l)}" type="button">${esc(l)}</button>`).join("");
  }

  function matches(t) {
    return (state.type === "all" || t.type === state.type) && (state.level === "all" || t.level === state.level);
  }

  function updateVisible() {
    $$(".task-card").forEach(c => { c.hidden = !matches(byId.get(c.dataset.id)); });
    const visible = tasks.filter(matches);
    $("#taskCount").textContent = `${visible.length} / ${tasks.length} 题`;
  }

  function closeAllDetails() {
    $$(".task-details").forEach(d => { d.open = false; });
  }

  function randomTask() {
    const visible = tasks.filter(matches);
    if (!visible.length) return null;
    const t = visible[Math.floor(Math.random() * visible.length)];
    const el = document.getElementById("task-" + t.id);
    if (!el) return null;
    el.classList.add("is-focus");
    setTimeout(() => el.classList.remove("is-focus"), 1800);
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    return t;
  }

  function updateTimer() {
    const m = Math.floor(state.seconds / 60).toString().padStart(2, "0");
    const s = (state.seconds % 60).toString().padStart(2, "0");
    $("#timer").textContent = `${m}:${s}`;
  }

  function stopTimer() {
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
    state.running = false;
    $("#startTimer").textContent = "开始计时";
  }

  function bind() {
    $("#typeChips").addEventListener("click", e => {
      const b = e.target.closest("[data-type]"); if (!b) return;
      state.type = b.dataset.type;
      $$("#typeChips [data-type]").forEach(x => x.classList.toggle("active", x === b));
      updateVisible();
    });
    $("#levelChips").addEventListener("click", e => {
      const b = e.target.closest("[data-level]"); if (!b) return;
      state.level = b.dataset.level;
      $$("#levelChips [data-level]").forEach(x => x.classList.toggle("active", x === b));
      updateVisible();
    });
    $("#hideAnswers").addEventListener("click", e => {
      closeAllDetails();
      state.hide = true;
      e.currentTarget.setAttribute("aria-pressed", "true");
      e.currentTarget.textContent = "答案已收起";
      setTimeout(() => { e.currentTarget.textContent = "隐藏所有答案"; }, 1200);
    });
    $("#randomTask").addEventListener("click", randomTask);
    $("#pickTask").addEventListener("click", () => {
      closeAllDetails();
      const t = randomTask();
      if (t) $("#selfTestText").textContent = `本题：${t.id} · ${t.level} U${t.unit} · ${t.title}。先写 20 分钟，再展开答案。`;
    });
    $("#startTimer").addEventListener("click", () => {
      if (state.running) { stopTimer(); return; }
      state.running = true;
      $("#startTimer").textContent = "暂停计时";
      state.timer = setInterval(() => {
        state.seconds -= 1;
        if (state.seconds <= 0) {
          state.seconds = 0;
          stopTimer();
          $("#selfTestText").textContent = "20 分钟到。停笔，检查 overview、时态和 150+ 词。";
        }
        updateTimer();
      }, 1000);
    });
    $("#resetTimer").addEventListener("click", () => {
      stopTimer();
      state.seconds = 20 * 60;
      updateTimer();
    });

    const lightbox = $("#lightbox");
    const img = $("#lightboxImg");
    const cap = $("#lightboxCaption");
    const close = () => {
      lightbox.hidden = true;
      img.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
    };
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-lightbox-src]");
      if (!b) return;
      img.src = b.dataset.lightboxSrc;
      cap.textContent = b.dataset.lightboxCaption || "";
      lightbox.hidden = false;
    });
    $("#lightboxClose").addEventListener("click", close);
    lightbox.addEventListener("click", e => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !lightbox.hidden) close(); });
  }

  function init() {
    renderModels();
    renderTasks();
    renderFilters();
    bind();
    updateVisible();
    updateTimer();
  }
  init();
})();
