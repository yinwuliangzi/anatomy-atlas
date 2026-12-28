(() => {
  "use strict";

  const DATA = window.ANATOMY_DATA;
  const CHUNKS = window.ANATOMY_CHUNKS;
  if (!DATA || !CHUNKS || !Array.isArray(CHUNKS.chunks)) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="empty">组块数据没有加载成功。</div>');
    return;
  }

  const POOL = DATA.questions.filter(q => q.inSys1);
  const BY_ID = new Map(POOL.map(q => [q.id, q]));
  const VOL_BY_NUM = new Map(DATA.volumes.map(v => [v.vol, v]));
  const LETTERS = ["A", "B", "C", "D", "E"];
  const SYSTEMS = ["运动系统", "呼吸系统", "脉管系统", "神经系统"];
  const SYS_CLASS = {
    "运动系统": "sys-locomotor",
    "呼吸系统": "sys-resp",
    "脉管系统": "sys-vascular",
    "神经系统": "sys-nerve"
  };
  const CHUNK_LIST = [...CHUNKS.chunks].filter(c => c && Array.isArray(c.questions));
  const CHUNK_COUNT = CHUNK_LIST.length;
  const TOTAL_Q = CHUNK_LIST.reduce((sum, c) => sum + c.questions.length, 0);
  const state = { system: "all", query: "" };
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  const tag = q => `<span class="tag ${SYS_CLASS[q.system] || "sys-locomotor"}">${esc(q.system)}</span>`;
  const volLabel = vol => VOL_BY_NUM.get(vol)?.short || `第${vol}卷`;
  const hot = (chunk) => {
    if (!chunk._hay) {
      const bits = [chunk.id, chunk.title, chunk.system || "", ...(chunk.core || []), chunk.memory || "", chunk.source || ""];
      chunk.questions.forEach(id => {
        const q = BY_ID.get(id);
        if (q) bits.push(q.id, q.stem, ...LETTERS.map(k => q.options[k] || ""));
      });
      chunk._hay = bits.join(" ").toLowerCase();
    }
    return chunk._hay;
  };
  function matches(chunk) {
    if (state.system !== "all" && chunk.system !== state.system) return false;
    const tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return tokens.every(t => hot(chunk).includes(t));
  }

  function renderChips() {
    const counts = {};
    CHUNK_LIST.forEach(c => { counts[c.system] = (counts[c.system] || 0) + 1; });
    $("#chunkSystemChips").innerHTML =
      `<button class="chip active" type="button" data-csystem="all">全部系统</button>` +
      SYSTEMS.map(name => `<button class="chip" type="button" data-csystem="${esc(name)}">${esc(name)} <span>${counts[name] || 0}</span></button>`).join("");
  }

  function chunkCard(chunk) {
    const core = (chunk.core || []).map(x => `<li>${esc(x)}</li>`).join("");
    return `<details class="chunk-card" id="chunk-${esc(chunk.id)}" data-chunk-id="${esc(chunk.id)}" data-system="${esc(chunk.system)}">` +
      `<summary><span class="chunk-id">${esc(chunk.id)}</span><span class="chunk-title">${esc(chunk.title)}</span>` +
      `<span class="chunk-count">${chunk.questions.length} 题</span></summary>` +
      `<div class="chunk-body">` +
        `<p class="chunk-prompt">先看标题，试着自己讲一遍这个组块的结构关系；再对照下面的块心。</p>` +
        `<ul class="chunk-core">${core}</ul>` +
        `<p class="chunk-memory"><b>记忆串</b>${esc(chunk.memory || "")}</p>` +
        `<p class="chunk-source"><b>材料来源</b>${esc(chunk.source || "")}</p>` +
        `<details class="chunk-qwrap"><summary>原题组（${chunk.questions.length} 题，点开自测）</summary>` +
        `<div class="chunk-q-list" data-qids="${esc(chunk.questions.join(","))}"></div></details>` +
      `</div>` +
    `</details>`;
  }

  function renderChunks() {
    let html = "";
    SYSTEMS.forEach(name => {
      const list = CHUNK_LIST.filter(c => c.system === name);
      if (!list.length) return;
      const qn = list.reduce((s, c) => s + c.questions.length, 0);
      html += `<section class="chunk-group" data-system="${esc(name)}">` +
        `<div class="chunk-group-head"><h3>${esc(name)}</h3><span>${list.length} 组块 · ${qn} 题 · 参考图解笔记</span></div>` +
        `<div class="chunk-cards">${list.map(chunkCard).join("")}</div></section>`;
    });
    $("#chunkList").innerHTML = html;
  }

  function renderQuestion(q) {
    const v = VOL_BY_NUM.get(q.vol);
    const opts = LETTERS.map(ch =>
      `<button class="opt" type="button" data-cq-opt="${ch}" data-qid="${esc(q.id)}">` +
      `<span class="opt-letter">${ch}</span><span class="opt-text">${esc(q.options[ch])}</span></button>`
    ).join("");
    return `<article class="chunk-q" data-qid="${esc(q.id)}">` +
      `<div class="chunk-q-head"><span class="chunk-q-id">${esc(q.id.replace("-", " / "))}</span>` +
      `${tag(q)}<span class="chunk-q-id">第${q.vol}卷 · ${esc(v ? v.short : "")}</span></div>` +
      `<p class="q-stem">${esc(q.stem)}</p>` +
      `<div class="options">${opts}</div>` +
      `<div class="chunk-q-tools"><button class="chunk-answer-btn" type="button" data-cq-reveal data-qid="${esc(q.id)}">看答案</button></div>` +
      `<div class="chunk-feedback" data-cq-feedback></div>` +
    `</article>`;
  }

  function renderQuestions(chunk, listEl) {
    if (listEl.dataset.rendered === "1") return;
    const qs = chunk.questions.map(id => BY_ID.get(id)).filter(Boolean);
    listEl.innerHTML = qs.map(renderQuestion).join("");
    listEl.dataset.rendered = "1";
  }

  function feedbackHtml(q, selected) {
    const correct = selected && selected === q.answer;
    const status = selected ? (correct ? "回答正确" : `你选择了 ${esc(selected)}`) : "已展开答案";
    return `<div class="answer-box${selected ? (correct ? " correct" : "") : ""}">` +
      `<div class="answer-line"><span class="answer-key${selected ? (correct ? " correct" : "") : ""}">【答案】${esc(q.answer)}</span><span>${status}</span></div>` +
      `<div class="explain">${esc(q.explanation)}</div>` +
      (q.note ? `<div class="note-line">整理注记：${esc(q.note)}</div>` : "") +
      `</div>`;
  }

  function answerQuestion(article, selected) {
    if (!article || article.classList.contains("is-answered")) return;
    const q = BY_ID.get(article.dataset.qid);
    if (!q) return;
    article.classList.add("is-answered");
    $$(".opt", article).forEach(btn => {
      const ch = btn.dataset.cqOpt;
      btn.disabled = true;
      if (ch === q.answer) btn.classList.add("is-correct");
      else if (selected && ch === selected) btn.classList.add("is-wrong");
    });
    const fb = $("[data-cq-feedback]", article);
    if (fb) {
      fb.innerHTML = feedbackHtml(q, selected);
      fb.classList.add("show");
    }
    const reveal = $("[data-cq-reveal]", article);
    if (reveal) reveal.disabled = true;
  }

  function applyFilter() {
    $$(".chunk-group").forEach(group => {
      const cards = $$(".chunk-card", group);
      let visible = 0;
      cards.forEach(card => {
        const chunk = CHUNK_LIST.find(c => c.id === card.dataset.chunkId);
        const ok = !!chunk && matches(chunk);
        card.hidden = !ok;
        if (ok) visible += 1;
      });
      group.hidden = visible === 0;
    });
    const visibleChunks = CHUNK_LIST.filter(matches);
    const n = visibleChunks.length;
    const qn = visibleChunks.reduce((s, c) => s + c.questions.length, 0);
    $("#chunkResultCount").textContent = n
      ? `显示 ${n} / ${CHUNK_COUNT} 个组块 · ${qn} 题`
      : "没有匹配的组块。换一个关键词，或把系统筛选放宽。";
    const hasResults = n > 0;
    if (!hasResults) {
      let empty = $("#chunkEmpty");
      if (!empty) {
        empty = document.createElement("div");
        empty.id = "chunkEmpty";
        empty.className = "empty";
        empty.innerHTML = '<span class="mono">NO MATCH</span>没有匹配的组块。';
        $("#chunkList").appendChild(empty);
      }
      empty.hidden = false;
    } else {
      const empty = $("#chunkEmpty");
      if (empty) empty.hidden = true;
    }
    const clear = $("#chunkSearchClear");
    if (clear) clear.hidden = !state.query;
  }

  function bind() {
    $("#chunkSystemChips").addEventListener("click", e => {
      const btn = e.target.closest("[data-csystem]");
      if (!btn) return;
      state.system = btn.dataset.csystem;
      $$("#chunkSystemChips [data-csystem]").forEach(b => b.classList.toggle("active", b === btn));
      applyFilter();
    });
    let timer = null;
    $("#chunkSearch").addEventListener("input", e => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.query = e.target.value;
        applyFilter();
      }, 120);
    });
    $("#chunkSearchClear").addEventListener("click", () => {
      $("#chunkSearch").value = "";
      state.query = "";
      applyFilter();
      $("#chunkSearch").focus();
    });
    $("#expandAll").addEventListener("click", () => {
      $$(".chunk-card").forEach(card => { if (!card.hidden) card.open = true; });
    });
    $("#collapseAll").addEventListener("click", () => {
      $$(".chunk-card").forEach(card => { card.open = false; });
    });
    $("#chunkList").addEventListener("toggle", e => {
      const card = e.target;
      if (!card.matches || !card.matches("details.chunk-card") || !card.open) return;
      const chunk = CHUNK_LIST.find(c => c.id === card.dataset.chunkId);
      const listEl = $(".chunk-q-list", card);
      if (chunk && listEl) renderQuestions(chunk, listEl);
    }, true);
    $("#chunkList").addEventListener("click", e => {
      const opt = e.target.closest("[data-cq-opt]");
      if (opt) {
        answerQuestion(opt.closest(".chunk-q"), opt.dataset.cqOpt);
        return;
      }
      const reveal = e.target.closest("[data-cq-reveal]");
      if (reveal) {
        answerQuestion(reveal.closest(".chunk-q"), null);
      }
    });
  }

  function init() {
    $("#chunkCount").textContent = CHUNK_COUNT;
    $("#chunkStat").textContent = CHUNK_COUNT;
    const avg = TOTAL_Q ? (TOTAL_Q / CHUNK_COUNT) : 0;
    $("#avgStat").textContent = avg ? avg.toFixed(1) : "—";
    renderChips();
    renderChunks();
    bind();
    applyFilter();
    openHashChunk();
    window.addEventListener("hashchange", openHashChunk);
  }

  function openHashChunk() {
    const id = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (!id.startsWith("chunk-")) return;
    const card = document.getElementById(id);
    if (!card) return;
    card.open = true;
    requestAnimationFrame(() => card.scrollIntoView({ block: "start" }));
  }

  init();
})();
