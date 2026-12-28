(() => {
  "use strict";

  const DATA = window.ANATOMY_DATA;
  if (!DATA || !Array.isArray(DATA.questions)) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="empty">题库数据没有加载成功，请确认 data/anatomy-data.js 与 index.html 在同一目录下。</div>');
    return;
  }

  const ALL = DATA.questions;
  const BY_ID = new Map(ALL.map(q => [q.id, q]));
  const VOL_BY_NUM = new Map(DATA.volumes.map(v => [v.vol, v]));
  const SYSTEM_NAMES = DATA.systems.map(s => s.name);
  const LETTERS = ["A", "B", "C", "D", "E"];
  const STORE_KEY = "anatomy-atlas-v1";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));

  const clone = value => JSON.parse(JSON.stringify(value));

  const SYS_CLASS = {
    "运动系统": "sys-locomotor",
    "呼吸系统": "sys-resp",
    "脉管系统": "sys-vascular",
    "神经系统": "sys-nerve",
    "消化系统": "sys-digest",
    "泌尿、生殖系统": "sys-uro"
  };
  const sysClass = name => SYS_CLASS[name] || "sys-locomotor";
  const volLabel = vol => VOL_BY_NUM.get(vol)?.short || `第${vol}卷`;

  const storage = {
    wrong: new Set(),
    fav: new Set(),
    mastered: new Set(),
    quizSession: null,
    studySession: null
  };

  const state = {
    course: "all",
    system: "all",
    volume: "all",
    status: "all",
    query: "",
    mode: "self",
    page: 1,
    pageSize: 8,
    browseSel: new Map(),
    mineTab: "wrong",
    exportMode: "full",
    quizActive: null,
    studyActive: null
  };

  /* ---------- storage ---------- */
  function validQuizSession(s) {
    return s && Array.isArray(s.ids) && s.ids.length > 0 &&
      s.ids.every(id => BY_ID.has(id)) &&
      Number.isInteger(s.index) && s.index >= 0 && s.index < s.ids.length &&
      Array.isArray(s.answers) &&
      s.answers.every(a => a && BY_ID.has(a.id) && LETTERS.includes(a.selected));
  }
  function validStudySession(s) {
    return s && Array.isArray(s.ids) && s.ids.length > 0 &&
      s.ids.every(id => BY_ID.has(id)) &&
      Number.isInteger(s.index) && s.index >= 0 && s.index < s.ids.length;
  }
  function loadStorage() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      ["wrong", "fav", "mastered"].forEach(key => {
        if (Array.isArray(d[key])) {
          d[key].forEach(id => {
            if (BY_ID.has(id)) storage[key].add(id);
          });
        }
      });
      storage.quizSession = validQuizSession(d.quizSession) ? d.quizSession : null;
      storage.studySession = validStudySession(d.studySession) ? d.studySession : null;
    } catch (err) {
      /* localStorage may be unavailable; the app still works for the current session. */
    }
  }
  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        wrong: [...storage.wrong],
        fav: [...storage.fav],
        mastered: [...storage.mastered],
        quizSession: storage.quizSession ? clone(storage.quizSession) : null,
        studySession: storage.studySession ? clone(storage.studySession) : null
      }));
    } catch (err) { /* ignore */ }
  }
  function saveQuizSession() {
    storage.quizSession = state.quizActive ? clone(state.quizActive) : null;
    persist();
  }
  function saveStudySession() {
    storage.studySession = state.studyActive ? clone(state.studyActive) : null;
    persist();
  }

  /* ---------- data helpers ---------- */
  function sortedQuestions() { return ALL; }

  function questionsForScope(scope) {
    if (!scope || scope === "all") return ALL;
    if (scope === "sys1") return ALL.filter(q => q.inSys1);
    if (scope === "wrong") return ALL.filter(q => storage.wrong.has(q.id));
    if (scope === "fav") return ALL.filter(q => storage.fav.has(q.id));
    if (scope.startsWith("sys:")) {
      const name = scope.slice(4);
      return ALL.filter(q => q.system === name);
    }
    if (scope.startsWith("vol:")) {
      const n = Number(scope.slice(4));
      return ALL.filter(q => q.vol === n);
    }
    return ALL;
  }

  function scopeLabel(scope) {
    if (!scope || scope === "all") return `全部 · ${ALL.length} 题`;
    if (scope === "sys1") return `系统解剖学1 · ${ALL.filter(q => q.inSys1).length} 题`;
    if (scope === "wrong") return `错题本 · ${storage.wrong.size} 题`;
    if (scope === "fav") return `收藏 · ${storage.fav.size} 题`;
    if (scope.startsWith("sys:")) {
      const name = scope.slice(4);
      return `${name} · ${ALL.filter(q => q.system === name).length} 题`;
    }
    if (scope.startsWith("vol:")) {
      const n = Number(scope.slice(4));
      const v = VOL_BY_NUM.get(n);
      return `第${n}卷 · ${v ? v.short : ""} · ${ALL.filter(q => q.vol === n).length} 题`;
    }
    return "全部";
  }

  function matchCourse(q) {
    if (state.course === "sys1") return q.inSys1;
    if (state.course === "other") return !q.inSys1;
    return true;
  }
  function matchSystem(q) {
    return state.system === "all" || q.system === state.system;
  }
  function matchVolume(q) {
    return state.volume === "all" || q.vol === Number(state.volume);
  }
  function matchStatus(q) {
    if (state.status === "wrong") return storage.wrong.has(q.id);
    if (state.status === "fav") return storage.fav.has(q.id);
    if (state.status === "mastered") return storage.mastered.has(q.id);
    return true;
  }
  function searchTokens() {
    return state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  }
  function matchQuery(q, tokens) {
    if (!tokens.length) return true;
    const hay = [
      q.id, q.stem, ...LETTERS.map(k => q.options[k] || ""), q.explanation || "", q.note || "",
      q.system, volLabel(q.vol), `第${q.vol}卷`, `第${q.n}题`, `第${q.vol}卷第${q.n}题`
    ].join(" ").toLowerCase();
    return tokens.every(t => hay.includes(t));
  }
  function currentFiltered() {
    const tokens = searchTokens();
    return sortedQuestions().filter(q =>
      matchCourse(q) && matchSystem(q) && matchVolume(q) && matchStatus(q) && matchQuery(q, tokens)
    );
  }

  function filterLabel() {
    const bits = [];
    if (state.course === "sys1") bits.push("系统解剖学1");
    else if (state.course === "other") bits.push("其他系统");
    if (state.system !== "all") bits.push(state.system);
    if (state.volume !== "all") bits.push(`第${state.volume}卷`);
    if (state.status === "wrong") bits.push("错题本");
    else if (state.status === "fav") bits.push("收藏");
    else if (state.status === "mastered") bits.push("已掌握");
    if (state.query.trim()) bits.push(`搜索“${state.query.trim()}”`);
    return bits.length ? bits.join(" · ") : "全部题库";
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function emptyHtml(mark, text) {
    return `<div class="empty"><span class="mono">${esc(mark)}</span>${esc(text)}</div>`;
  }

  /* ---------- shared UI pieces ---------- */
  function tagsHtml(q) {
    return `<span class="tag ${sysClass(q.system)}">${esc(q.system)}</span>`;
  }
  function optionsHtml(q, { selected = null, revealed = false, interactive = false, disabled = false } = {}) {
    return LETTERS.map(ch => {
      const correct = revealed && ch === q.answer;
      const wrong = revealed && selected === ch && ch !== q.answer;
      const cls = `opt${correct ? " is-correct" : ""}${wrong ? " is-wrong" : ""}`;
      const dis = disabled || revealed || !interactive;
      const attrs = interactive && !revealed
        ? ` data-action="browse-opt" data-id="${esc(q.id)}" data-opt="${ch}"`
        : "";
      return `<button class="${cls}" type="button"${dis ? " disabled" : ""}${attrs}>` +
        `<span class="opt-letter">${ch}</span><span class="opt-text">${esc(q.options[ch])}</span></button>`;
    }).join("");
  }
  function answerBoxHtml(q, { selected = null, showSelected = false } = {}) {
    const isCorrect = selected && selected === q.answer;
    const cls = selected ? (isCorrect ? " correct" : "") : "";
    const status = showSelected && selected
      ? (isCorrect ? "回答正确" : `你选择了 ${esc(selected)}`)
      : "已展开答案";
    return `<div class="answer-box${cls}">` +
      `<div class="answer-line"><span class="answer-key${cls}">【答案】${esc(q.answer)}</span><span>${status}</span></div>` +
      `<div class="explain">${esc(q.explanation)}</div>` +
      (q.note ? `<div class="note-line">整理注记：${esc(q.note)}</div>` : "") +
      `</div>`;
  }
  function starBtnHtml(q) {
    const active = storage.fav.has(q.id);
    return `<button class="star-btn${active ? " active" : ""}" type="button" data-action="toggle-fav" data-id="${esc(q.id)}" aria-label="${active ? "取消收藏" : "收藏"}" title="${active ? "取消收藏" : "收藏"}">${active ? "★" : "☆"}</button>`;
  }
  function wrongBtnHtml(q) {
    const active = storage.wrong.has(q.id);
    return `<button class="mark-btn${active ? " active" : ""}" type="button" data-action="toggle-wrong" data-id="${esc(q.id)}" title="${active ? "移出错题本" : "加入错题本"}">${active ? "已记错题" : "记错题"}</button>`;
  }

  /* ---------- browse ---------- */
  function browseCardHtml(q) {
    const st = state.browseSel.get(q.id);
    const study = state.mode === "study";
    const selected = study ? null : (st?.selected || null);
    const revealed = study || !!st?.revealed;
    const v = VOL_BY_NUM.get(q.vol);
    let footer = "";
    if (!study) {
      footer = `<div class="q-foot"><span>${revealed ? (selected ? "已作答" : "答案已展开") : "选择 A–E 作答"}</span>` +
        `<div class="q-foot-actions">` +
        (revealed
          ? `<button class="btn tiny" type="button" data-action="browse-reset" data-id="${esc(q.id)}">重做本题</button>`
          : `<button class="btn tiny" type="button" data-action="browse-reveal" data-id="${esc(q.id)}">查看答案</button>`) +
        `</div></div>`;
    }
    return `<article class="q-card" data-qid="${esc(q.id)}">` +
      `<div class="q-head">` +
        `<span class="q-id">${esc(q.id.replace("-", " / "))}</span>` +
        tagsHtml(q) +
        `<span class="q-vol">第${q.vol}卷 · ${esc(v ? v.short : "")}</span>` +
        `<span class="q-actions">${starBtnHtml(q)}${wrongBtnHtml(q)}</span>` +
      `</div>` +
      `<p class="q-stem">${esc(q.stem)}</p>` +
      `<div class="options">${optionsHtml(q, { selected, revealed, interactive: !study, disabled: study })}</div>` +
      (revealed ? answerBoxHtml(q, { selected, showSelected: !study }) : "") +
      footer +
      `</article>`;
  }

  function renderPager(total, pages) {
    const pager = $("#pager");
    if (total <= state.pageSize) {
      pager.innerHTML = "";
      return;
    }
    const current = state.page;
    const nums = [];
    const push = n => { if (n >= 1 && n <= pages && !nums.includes(n)) nums.push(n); };
    push(1);
    for (let n = current - 1; n <= current + 1; n++) push(n);
    push(pages);
    nums.sort((a, b) => a - b);
    const parts = [`<button type="button" data-page="${current - 1}" ${current <= 1 ? "disabled" : ""}>←</button>`];
    nums.forEach((n, i) => {
      if (i > 0 && n - nums[i - 1] > 1) parts.push(`<span class="page-info">…</span>`);
      parts.push(`<button type="button" data-page="${n}" class="${n === current ? "active" : ""}">${n}</button>`);
    });
    parts.push(`<button type="button" data-page="${current + 1}" ${current >= pages ? "disabled" : ""}>→</button>`);
    parts.push(`<span class="page-info">${current} / ${pages} 页</span>`);
    pager.innerHTML = parts.join("");
  }

  function renderBrowse() {
    const list = currentFiltered();
    const total = list.length;
    const pages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > pages) state.page = pages;
    if (state.page < 1) state.page = 1;
    const slice = list.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
    $("#questionList").innerHTML = slice.length
      ? slice.map(browseCardHtml).join("")
      : emptyHtml("NO MATCH", "没有符合条件的题目。换一个关键词，或把筛选条件放宽。");
    $("#resultCount").textContent = total
      ? `命中 ${total} 题 · 第 ${state.page} / ${pages} 页`
      : "命中 0 题";
    renderPager(total, pages);
    $("#exportScopeText").textContent = `当前范围：${filterLabel()} · 命中 ${total} 题`;
    $("#searchClear").hidden = !state.query;
    $("#searchInput").value = state.query;
  }

  function syncFilterControls() {
    $$("#courseChips [data-course]").forEach(el =>
      el.classList.toggle("active", el.dataset.course === state.course));
    $$("#systemChips [data-system]").forEach(el =>
      el.classList.toggle("active", el.dataset.system === state.system));
    $("#volumeSelect").value = state.volume;
    $("#statusSelect").value = state.status;
    $$("#browseMode [data-mode]").forEach(el =>
      el.classList.toggle("active", el.dataset.mode === state.mode));
    $$("#exportMode [data-mode]").forEach(el =>
      el.classList.toggle("active", el.dataset.mode === state.exportMode));
    $("#searchClear").hidden = !state.query;
    $("#searchInput").value = state.query;
  }

  function courseHasSystem(course, system) {
    if (system === "all") return true;
    return ALL.some(q => q.system === system && (course === "sys1" ? q.inSys1 : !q.inSys1));
  }
  function courseSystemHasVolume(course, system, volume) {
    return ALL.some(q =>
      q.vol === Number(volume) &&
      (course === "all" || (course === "sys1" ? q.inSys1 : !q.inSys1)) &&
      (system === "all" || q.system === system)
    );
  }
  function setCourse(course) {
    state.course = course;
    if (state.system !== "all" && !courseHasSystem(course, state.system)) state.system = "all";
    if (state.volume !== "all" && !courseSystemHasVolume(state.course, state.system, state.volume)) state.volume = "all";
    state.page = 1;
    syncFilterControls();
    renderBrowse();
  }
  function setSystem(system) {
    state.system = system;
    if (system !== "all") {
      if (state.course === "sys1" && !courseHasSystem("sys1", system)) state.course = "all";
      if (state.course === "other" && !courseHasSystem("other", system)) state.course = "all";
    }
    if (state.volume !== "all" && !courseSystemHasVolume(state.course, state.system, state.volume)) state.volume = "all";
    state.page = 1;
    syncFilterControls();
    renderBrowse();
  }
  function setVolume(volume) {
    state.volume = volume;
    if (volume !== "all") {
      state.course = "all";
      state.system = "all";
    }
    state.page = 1;
    syncFilterControls();
    renderBrowse();
  }
  function setQuery(query) {
    state.query = query;
    state.page = 1;
    syncFilterControls();
    renderBrowse();
  }
  function clearFilters() {
    state.course = "all"; state.system = "all"; state.volume = "all";
    state.status = "all"; state.query = ""; state.page = 1;
    syncFilterControls();
    renderBrowse();
  }

  /* ---------- quiz ---------- */
  function quizSessionClone() {
    return state.quizActive ? clone(state.quizActive) : null;
  }
  function quizCorrectCount(active) {
    return active.answers.filter(a => a.correct).length;
  }
  function currentQuizQuestion() {
    if (!state.quizActive) return null;
    return BY_ID.get(state.quizActive.ids[state.quizActive.index]) || null;
  }
  function currentQuizAnswer() {
    const q = currentQuizQuestion();
    if (!q) return null;
    return state.quizActive.answers.find(a => a.id === q.id) || null;
  }

  function renderQuizIdle() {
    $("#quizSetup").hidden = false;
    $("#quizPlay").hidden = true;
    $("#quizResult").hidden = true;
    const scope = $("#quizScope").value;
    $("#quizScopeHint").textContent = scopeLabel(scope);
    const resume = $("#quizResume");
    if (storage.quizSession) {
      resume.hidden = false;
      const s = storage.quizSession;
      resume.textContent = `继续上次（第${s.index + 1} / ${s.ids.length} 题）`;
    } else {
      resume.hidden = true;
    }
  }

  function renderQuiz() {
    const active = state.quizActive;
    if (!active) { renderQuizIdle(); return; }
    if (active.finished) { renderQuizResult(); return; }
    $("#quizSetup").hidden = true;
    $("#quizResult").hidden = true;
    $("#quizPlay").hidden = false;
    const q = currentQuizQuestion();
    if (!q) { renderQuizIdle(); return; }
    const ans = currentQuizAnswer();
    const n = active.ids.length;
    const correctN = quizCorrectCount(active);
    const answeredN = active.answers.length;
    $("#quizProgressText").textContent = `第 ${active.index + 1} / ${n} 题 · ${active.label}`;
    $("#quizScore").textContent = `答对 ${correctN} / ${answeredN}`;
    $("#quizProgressBar").style.width = `${((active.index + (ans ? 1 : 0)) / n) * 100}%`;
    const selected = ans ? ans.selected : null;
    const revealed = !!ans;
    const footer = revealed
      ? `<div class="quiz-nav"><span class="quiz-nav-left">${ans.correct ? "回答正确" : "答错了，已加入错题本"}</span>` +
        `<button class="btn primary" type="button" data-action="quiz-next">${active.index === n - 1 ? "查看结果" : "下一题 →"}</button></div>`
      : `<div class="quiz-nav"><span class="quiz-nav-left">选择 A–E 作答</span><span class="microcopy">快捷键 A–E / 1–5</span></div>`;
    $("#quizBody").innerHTML = `<article class="q-card">` +
      `<div class="q-head"><span class="q-id">${esc(q.id.replace("-", " / "))}</span>${tagsHtml(q)}` +
      `<span class="q-vol">第${q.vol}卷 · ${esc(volLabel(q.vol))}</span></div>` +
      `<p class="q-stem">${esc(q.stem)}</p>` +
      `<div class="options">${quizOptionsHtml(q, selected, revealed)}</div>` +
      (revealed ? answerBoxHtml(q, { selected, showSelected: true }) : "") +
      footer + `</article>`;
  }

  function quizOptionsHtml(q, selected, revealed) {
    return LETTERS.map(ch => {
      const correct = revealed && ch === q.answer;
      const wrong = revealed && selected === ch && ch !== q.answer;
      const cls = `opt${correct ? " is-correct" : ""}${wrong ? " is-wrong" : ""}`;
      return `<button class="${cls}" type="button"${revealed ? " disabled" : ""} data-action="quiz-opt" data-id="${esc(q.id)}" data-opt="${ch}">` +
        `<span class="opt-letter">${ch}</span><span class="opt-text">${esc(q.options[ch])}</span></button>`;
    }).join("");
  }

  function beginQuiz(ids, label, order) {
    if (!ids.length) return false;
    const ordered = order === "random" ? shuffle(ids) : ids.slice();
    state.quizActive = {
      ids: ordered.map(q => q.id),
      index: 0,
      answers: [],
      label,
      order,
      finished: false,
      startedAt: Date.now()
    };
    storage.quizSession = clone(state.quizActive);
    persist();
    renderQuiz();
    return true;
  }

  function startQuizForScope(scope, count, order) {
    const base = questionsForScope(scope);
    if (!base.length) { toast("这个范围目前没有题目"); return false; }
    let list = base.slice();
    if (order === "random") list = shuffle(list);
    const limit = count === "all" ? list.length : Math.min(Number(count) || 20, list.length);
    const picked = list.slice(0, limit);
    const label = scopeLabel(scope);
    return beginQuiz(picked, label, "seq");
  }

  function answerQuiz(opt) {
    const active = state.quizActive;
    if (!active || active.finished) return;
    const q = currentQuizQuestion();
    if (!q) return;
    if (active.answers.some(a => a.id === q.id)) return;
    if (!LETTERS.includes(opt)) return;
    const correct = opt === q.answer;
    active.answers.push({ id: q.id, selected: opt, correct });
    if (correct) {
      if (storage.wrong.has(q.id)) storage.wrong.delete(q.id);
    } else {
      storage.wrong.add(q.id);
      storage.mastered.delete(q.id);
    }
    saveQuizSession();
    updateCounts();
    renderQuiz();
    if (!correct) toast(`答错了，正确答案 ${q.answer}，已加入错题本`);
  }

  function nextQuiz() {
    const active = state.quizActive;
    if (!active || active.finished) return;
    const q = currentQuizQuestion();
    if (!q || !active.answers.some(a => a.id === q.id)) return;
    if (active.index >= active.ids.length - 1) {
      active.finished = true;
      storage.quizSession = null;
      persist();
      renderQuizResult();
      return;
    }
    active.index += 1;
    saveQuizSession();
    renderQuiz();
  }

  function quizWrongIds(active) {
    return active.answers.filter(a => !a.correct).map(a => a.id);
  }

  function renderQuizResult() {
    const active = state.quizActive;
    if (!active) { renderQuizIdle(); return; }
    $("#quizSetup").hidden = true;
    $("#quizPlay").hidden = true;
    $("#quizResult").hidden = false;
    const total = active.ids.length;
    const correctN = quizCorrectCount(active);
    const wrongIds = quizWrongIds(active);
    const pct = total ? Math.round((correctN / total) * 100) : 0;
    let wrongHtml = "";
    if (wrongIds.length) {
      wrongHtml = `<div class="mini-list">` + wrongIds.map(id => {
        const q = BY_ID.get(id);
        const a = active.answers.find(x => x.id === id);
        if (!q || !a) return "";
        return `<div class="mini-card"><div class="q-head"><span class="q-id">${esc(q.id.replace("-", " / "))}</span>${tagsHtml(q)}` +
          `<span class="q-vol">第${q.vol}卷 · ${esc(volLabel(q.vol))}</span></div>` +
          `<p class="q-stem">${esc(q.stem)}</p>` +
          `<p class="microcopy">你选了 ${esc(a.selected)} · 正确答案 <b>${esc(q.answer)}</b></p>` +
          `<div class="answer-box"><div class="explain">${esc(q.explanation)}</div></div></div>`;
      }).join("") + `</div>`;
    }
    $("#quizResult").innerHTML = `<p class="eyebrow">QUIZ COMPLETE</p>` +
      `<h3 class="result-title">本轮完成</h3>` +
      `<p class="result-score">${pct}%</p>` +
      `<p class="result-line">答对 ${correctN} / ${total} 题${wrongIds.length ? `，错 ${wrongIds.length} 题；错题已进入错题本。` : "，全部正确。"}</p>` +
      `<div class="result-actions">` +
        (wrongIds.length ? `<button class="btn primary" type="button" data-action="quiz-retry" data-label="本轮错题">重做错题（${wrongIds.length}）</button>` : "") +
        `<button class="btn" type="button" data-action="quiz-idle">返回设置</button>` +
      `</div>` + wrongHtml;

    state.quizResultWrongIds = wrongIds;
  }

  /* ---------- study ---------- */
  function renderStudyIdle() {
    $("#studySetup").hidden = false;
    $("#studyPlay").hidden = true;
    $("#studyResult").hidden = true;
    const scope = $("#studyScope").value;
    $("#studyScopeHint").textContent = scopeLabel(scope);
    const resume = $("#studyResume");
    if (storage.studySession) {
      resume.hidden = false;
      const s = storage.studySession;
      resume.textContent = `继续上次（第${s.index + 1} / ${s.ids.length} 题）`;
    } else {
      resume.hidden = true;
    }
  }

  function currentStudyQuestion() {
    if (!state.studyActive) return null;
    return BY_ID.get(state.studyActive.ids[state.studyActive.index]) || null;
  }

  function renderStudy() {
    const active = state.studyActive;
    if (!active) { renderStudyIdle(); return; }
    if (active.finished) { renderStudyResult(); return; }
    $("#studySetup").hidden = true;
    $("#studyResult").hidden = true;
    $("#studyPlay").hidden = false;
    const q = currentStudyQuestion();
    if (!q) { renderStudyIdle(); return; }
    const n = active.ids.length;
    $("#studyProgressText").textContent = `第 ${active.index + 1} / ${n} 题 · ${active.label}`;
    $("#studyProgressPill").textContent = `会 ${active.known || 0} · 不会 ${active.unknown || 0}`;
    $("#studyProgressBar").style.width = `${((active.index + (active.revealed ? 1 : 0)) / n) * 100}%`;
    const revealed = !!active.revealed;
    const opts = LETTERS.map(ch => {
      const cls = `opt${revealed && ch === q.answer ? " is-correct" : ""}`;
      return `<button class="${cls}" type="button" disabled><span class="opt-letter">${ch}</span><span class="opt-text">${esc(q.options[ch])}</span></button>`;
    }).join("");
    const actions = revealed
      ? `<div class="study-actions">` +
        `<button class="btn" type="button" data-action="study-unknown">不会，加入错题</button>` +
        `<button class="btn primary" type="button" data-action="study-known">会了，标记掌握</button>` +
        `</div>`
      : `<div class="study-actions"><button class="btn primary" type="button" data-action="study-reveal">显示答案</button></div>`;
    $("#studyBody").innerHTML = `<article class="q-card">` +
      `<div class="q-head"><span class="q-id">${esc(q.id.replace("-", " / "))}</span>${tagsHtml(q)}` +
      `<span class="q-vol">第${q.vol}卷 · ${esc(volLabel(q.vol))}</span></div>` +
      `<p class="q-stem">${esc(q.stem)}</p>` +
      `<div class="options">${opts}</div>` +
      (revealed ? `<div class="study-answer">${answerBoxHtml(q, { selected: null })}</div>` : "") +
      actions +
      `<div class="q-foot"><span>先回想，再揭晓</span><span><button class="text-btn" type="button" data-action="study-exit">退出本轮</button></span></div>` +
      `</article>`;
  }

  function beginStudy(ids, label, order) {
    if (!ids.length) return false;
    const ordered = order === "random" ? shuffle(ids) : ids.slice();
    state.studyActive = {
      ids: ordered.map(q => q.id),
      index: 0,
      label,
      order,
      revealed: false,
      known: 0,
      unknown: 0,
      unknownIds: [],
      finished: false
    };
    storage.studySession = clone(state.studyActive);
    persist();
    renderStudy();
    return true;
  }

  function startStudyForScope(scope, order) {
    const base = questionsForScope(scope);
    if (!base.length) { toast("这个范围目前没有题目"); return false; }
    return beginStudy(base, scopeLabel(scope), order);
  }

  function revealStudy() {
    if (!state.studyActive) return;
    state.studyActive.revealed = true;
    saveStudySession();
    renderStudy();
  }

  function finishStudyStep(known) {
    const active = state.studyActive;
    if (!active || active.finished) return;
    const q = currentStudyQuestion();
    if (!q) return;
    if (known) {
      storage.mastered.add(q.id);
      storage.wrong.delete(q.id);
      active.known = (active.known || 0) + 1;
    } else {
      storage.wrong.add(q.id);
      storage.mastered.delete(q.id);
      active.unknown = (active.unknown || 0) + 1;
      if (!Array.isArray(active.unknownIds)) active.unknownIds = [];
      active.unknownIds.push(q.id);
    }
    if (active.index >= active.ids.length - 1) {
      active.finished = true;
      storage.studySession = null;
      persist();
      updateCounts();
      renderStudyResult();
      return;
    }
    active.index += 1;
    active.revealed = false;
    saveStudySession();
    updateCounts();
    renderStudy();
  }

  function renderStudyResult() {
    const active = state.studyActive;
    if (!active) { renderStudyIdle(); return; }
    $("#studySetup").hidden = true;
    $("#studyPlay").hidden = true;
    $("#studyResult").hidden = false;
    const total = active.ids.length;
    const known = active.known || 0;
    const unknown = active.unknown || 0;
    const pct = total ? Math.round((known / total) * 100) : 0;
    const unknownIds = Array.isArray(active.unknownIds) ? active.unknownIds : [];
    $("#studyResult").innerHTML = `<p class="eyebrow">STUDY COMPLETE</p>` +
      `<h3 class="result-title">本轮背题完成</h3>` +
      `<p class="result-score">${pct}%</p>` +
      `<p class="result-line">会 ${known} 题，不会 ${unknown} 题。不会的题已加入错题本。</p>` +
      `<div class="result-actions">` +
        (unknownIds.length ? `<button class="btn primary" type="button" data-action="study-unknown-again" data-label="重背不会的">重背不会的（${unknownIds.length}）</button>` : "") +
        `<button class="btn" type="button" data-action="study-again">再背一轮</button>` +
        `<button class="btn" type="button" data-action="study-idle">返回设置</button>` +
      `</div>`;
    state.studyResultData = { ids: active.ids.slice(), unknownIds };
  }

  /* ---------- mine ---------- */
  function mineCardHtml(q, kind) {
    return `<article class="mini-card">` +
      `<div class="q-head"><span class="q-id">${esc(q.id.replace("-", " / "))}</span>${tagsHtml(q)}` +
      `<span class="q-vol">第${q.vol}卷 · ${esc(volLabel(q.vol))}</span>` +
      `<span class="q-actions"><button class="text-btn" type="button" data-action="mine-remove" data-kind="${kind}" data-id="${esc(q.id)}">移出</button></span></div>` +
      `<p class="q-stem">${esc(q.stem)}</p>` +
      `<div class="options">` + LETTERS.map(ch => {
        const cls = `opt${ch === q.answer ? " is-correct" : ""}`;
        return `<div class="${cls}"><span class="opt-letter">${ch}</span><span class="opt-text">${esc(q.options[ch])}</span></div>`;
      }).join("") + `</div>` +
      answerBoxHtml(q, { selected: q.answer, showSelected: false }) +
      `</article>`;
  }

  function renderMine() {
    const kind = state.mineTab;
    const set = kind === "wrong" ? storage.wrong : storage.fav;
    const qs = ALL.filter(q => set.has(q.id));
    $$("#mineTabs [data-tab]").forEach(el => {
      el.classList.toggle("active", el.dataset.tab === kind);
      el.setAttribute("aria-selected", el.dataset.tab === kind ? "true" : "false");
    });
    $("#mineWrongCount").textContent = storage.wrong.size;
    $("#mineFavCount").textContent = storage.fav.size;
    if (!qs.length) {
      $("#mineList").innerHTML = kind === "wrong"
        ? emptyHtml("WRONG BOOK / EMPTY", "错题本还没有题。刷题时答错的题会自动进来。")
        : emptyHtml("FAVORITES / EMPTY", "还没有收藏题目。点题卡右上角的 ☆ 就能收藏。");
      return;
    }
    $("#mineList").innerHTML = `<div class="mini-list">${qs.map(q => mineCardHtml(q, kind)).join("")}</div>`;
  }

  function setMineTab(tab) {
    state.mineTab = tab === "fav" ? "fav" : "wrong";
    renderMine();
  }

  /* ---------- counts / controls ---------- */
  function populateScopeSelects() {
    const prevQuiz = $("#quizScope").value || "all";
    const prevStudy = $("#studyScope").value || "all";
    const build = () => {
      const parts = [];
      parts.push(`<optgroup label="课程"><option value="all">全部 · ${ALL.length} 题</option>` +
        `<option value="sys1">系统解剖学1 · ${ALL.filter(q => q.inSys1).length} 题</option></optgroup>`);
      parts.push(`<optgroup label="系统">` + SYSTEM_NAMES.map(name => {
        const count = ALL.filter(q => q.system === name).length;
        return `<option value="sys:${esc(name)}">${esc(name)} · ${count} 题</option>`;
      }).join("") + `</optgroup>`);
      parts.push(`<optgroup label="小练">` + DATA.volumes.map(v =>
        `<option value="vol:${v.vol}">第${v.vol}卷 · ${esc(v.short)} · ${v.count} 题</option>`).join("") + `</optgroup>`);
      parts.push(`<optgroup label="我的"><option value="wrong">错题本 · ${storage.wrong.size} 题</option>` +
        `<option value="fav">收藏 · ${storage.fav.size} 题</option></optgroup>`);
      return parts.join("");
    };
    const html = build();
    ["#quizScope", "#studyScope"].forEach(sel => {
      const el = $(sel);
      el.innerHTML = html;
      el.value = sel === "#quizScope" ? prevQuiz : prevStudy;
      if (![...el.options].some(o => o.value === el.value)) el.value = "all";
    });
  }

  function updateCounts() {
    $("#navWrong").textContent = storage.wrong.size;
    $("#navFav").textContent = storage.fav.size;
    const meta = $("#headerMeta span");
    if (meta) meta.textContent = `本地保存 · 错题 ${storage.wrong.size} · 收藏 ${storage.fav.size}`;
    const mw = $("#mineWrongCount"), mf = $("#mineFavCount");
    if (mw) mw.textContent = storage.wrong.size;
    if (mf) mf.textContent = storage.fav.size;
    const ex = $("#exportMineText");
    if (ex) ex.textContent = `错题 ${storage.wrong.size} 题 · 收藏 ${storage.fav.size} 题`;
    populateScopeSelects();
    if ($("#quizSetup") && !$("#quizSetup").hidden) {
      $("#quizScopeHint").textContent = scopeLabel($("#quizScope").value);
    }
    if ($("#studySetup") && !$("#studySetup").hidden) {
      $("#studyScopeHint").textContent = scopeLabel($("#studyScope").value);
    }
    syncResumeButtons();
  }

  function syncResumeButtons() {
    const qr = $("#quizResume");
    if (qr) {
      if (storage.quizSession) {
        qr.hidden = false;
        qr.textContent = `继续上次（第${storage.quizSession.index + 1} / ${storage.quizSession.ids.length} 题）`;
      } else {
        qr.hidden = true;
      }
    }
    const sr = $("#studyResume");
    if (sr) {
      if (storage.studySession) {
        sr.hidden = false;
        sr.textContent = `继续上次（第${storage.studySession.index + 1} / ${storage.studySession.ids.length} 题）`;
      } else {
        sr.hidden = true;
      }
    }
  }

  function initControls() {
    const total = ALL.length;
    const sys1 = ALL.filter(q => q.inSys1).length;
    const other = total - sys1;
    $("#courseChips").innerHTML =
      `<button type="button" class="chip" data-course="all">全部 <span>${total}</span></button>` +
      `<button type="button" class="chip" data-course="sys1">系统解剖学1 <span>${sys1}</span></button>` +
      `<button type="button" class="chip" data-course="other">其他 <span>${other}</span></button>`;
    $("#systemChips").innerHTML =
      `<button type="button" class="chip" data-system="all">全部系统</button>` +
      SYSTEM_NAMES.map(name => {
        const count = ALL.filter(q => q.system === name).length;
        return `<button type="button" class="chip" data-system="${esc(name)}">${esc(name)} <span>${count}</span></button>`;
      }).join("");
    $("#volumeSelect").innerHTML = `<option value="all">全部小练</option>` +
      DATA.volumes.map(v => `<option value="${v.vol}">第${v.vol}卷 · ${esc(v.short)}（${v.count}）</option>`).join("");
    $("#heroSuggest").innerHTML = ["股神经", "内囊", "声门裂", "房室结", "肾门"].map(k =>
      `<button type="button" class="chip" data-hero-search="${esc(k)}">${esc(k)}</button>`).join("");
    populateScopeSelects();
  }

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------- export / print ---------- */
  function zipName(parts) {
    return parts.filter(Boolean).join("_").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, "");
  }
  function dateCompact() {
    const d = new Date();
    const p = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
  }
  function downloadBlob(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function downloadText(filename, text, mime) {
    downloadBlob(filename, new Blob([text], { type: mime || "text/plain;charset=utf-8" }));
  }

  function grouping(questions) {
    const groups = [];
    let current = null;
    questions.forEach(q => {
      if (!current || current.system !== q.system) {
        current = { system: q.system, items: [] };
        groups.push(current);
      }
      current.items.push(q);
    });
    return groups;
  }

  function csvCell(value) {
    return `"${String(value == null ? "" : value).replace(/"/g, '""')}"`;
  }
  function questionsToCsv(questions, mode) {
    const header = ["编号", "系统", "小练", "原题号", "题干", "A", "B", "C", "D", "E"];
    if (mode === "full") header.push("答案", "解析", "注记");
    const lines = [header.map(csvCell).join(",")];
    questions.forEach(q => {
      const v = VOL_BY_NUM.get(q.vol);
      const row = [
        q.id, q.system, `第${q.vol}卷 ${v ? v.short : ""}`, q.n, q.stem,
        q.options.A, q.options.B, q.options.C, q.options.D, q.options.E
      ];
      if (mode === "full") row.push(q.answer, q.explanation, q.note || "");
      lines.push(row.map(csvCell).join(","));
    });
    return "\ufeff" + lines.join("\r\n") + "\r\n";
  }

  function wordSectionHtml(questions, mode, metaLine) {
    const groups = grouping(questions);
    let body = `<h1>系统解剖学 · 选择题</h1><p class="meta">${esc(metaLine)}</p>`;
    groups.forEach((g, gi) => {
      body += `<h2>${String(gi + 1).padStart(2, "0")}　${esc(g.system)}（${g.items.length}题）</h2>`;
      g.items.forEach(q => {
        const v = VOL_BY_NUM.get(q.vol);
        body += `<p class="stem"><b>${esc(q.id)}　第${q.vol}卷 ${esc(v ? v.short : "")} 第${q.n}题</b>　${esc(q.stem)}</p>`;
        body += `<div class="opts">` + LETTERS.map(ch =>
          `<p>${ch}. ${esc(q.options[ch])}</p>`).join("") + `</div>`;
        if (mode === "full") {
          body += `<p class="ans">【答案】${esc(q.answer)}　${esc(q.explanation)}</p>`;
          if (q.note) body += `<p class="note">整理注记：${esc(q.note)}</p>`;
        }
      });
    });
    return body;
  }

  function questionsToWordHtml(questions, mode, metaLine) {
    const css = `body{font-family:"SimSun","Songti SC",serif;font-size:11pt;line-height:1.55;color:#111;}h1{font-size:19pt;margin:0 0 4pt;}h2{font-size:13pt;margin:16pt 0 6pt;border-bottom:1pt solid #999;padding-bottom:2pt;}.meta{color:#555;font-size:9pt;margin:0 0 10pt;}.stem{margin:8pt 0 2pt;font-size:11pt;}.opts p{margin:1pt 0 1pt 12pt;font-size:10pt;}.ans{margin:3pt 0 0 12pt;color:#8d2f1d;font-size:10pt;}.note{margin:1pt 0 0 12pt;color:#555;font-size:9pt;}`;
    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>系统解剖学_选择题</title><style>${css}</style></head><body>${wordSectionHtml(questions, mode, metaLine)}</body></html>`;
  }

  function questionsToMarkdown(questions, mode, metaLine) {
    let out = `# 系统解剖学 · 选择题\n\n${metaLine}\n\n`;
    grouping(questions).forEach(g => {
      out += `## ${g.system}（${g.items.length}题）\n\n`;
      g.items.forEach(q => {
        const v = VOL_BY_NUM.get(q.vol);
        out += `### ${q.id}｜第${q.vol}卷 ${v ? v.short : ""}｜第${q.n}题\n\n**${q.stem}**\n\n`;
        LETTERS.forEach(ch => { out += `- **${ch}.** ${q.options[ch]}\n`; });
        if (mode === "full") {
          out += `\n**答案：** ${q.answer}\n\n${q.explanation}\n`;
          if (q.note) out += `\n> 整理注记：${q.note}\n`;
        }
        out += "\n";
      });
    });
    return out;
  }

  function questionsToJson(questions, mode) {
    const data = questions.map(q => {
      const copy = { ...q };
      if (mode !== "full") {
        delete copy.answer;
        delete copy.explanation;
      }
      return copy;
    });
    return JSON.stringify(data, null, 2);
  }

  function printQuestionHtml(q, mode) {
    const v = VOL_BY_NUM.get(q.vol);
    let html = `<div class="print-q"><h3>${esc(q.id)}　第${q.vol}卷 ${esc(v ? v.short : "")} 第${q.n}题　${esc(q.stem)}</h3>`;
    html += `<div class="print-opts">` + LETTERS.map(ch => `<div>${ch}. ${esc(q.options[ch])}</div>`).join("") + `</div>`;
    if (mode === "full") {
      html += `<div class="print-ans">【答案】${esc(q.answer)}　${esc(q.explanation)}</div>`;
      if (q.note) html += `<div class="print-note">整理注记：${esc(q.note)}</div>`;
    }
    html += `</div>`;
    return html;
  }
  function printQuestions(questions, mode) {
    if (!questions.length) { toast("没有可导出的题目"); return; }
    const title = `系统解剖学 · 选择题（${filterLabel()}，${questions.length}题）`;
    let html = `<h1>系统解剖学 · 选择题</h1><p class="print-meta">${esc(title)} · ${mode === "full" ? "含答案解析" : "仅题目"}</p>`;
    grouping(questions).forEach(g => {
      html += `<h2>${esc(g.system)}（${g.items.length}题）</h2>`;
      g.items.forEach(q => { html += printQuestionHtml(q, mode); });
    });
    $("#printArea").innerHTML = html;
    const oldTitle = document.title;
    document.title = zipName(["系统解剖学", "筛选导出", `${questions.length}题`, mode === "full" ? "含答案解析" : "仅题目", dateCompact()]);
    window.print();
    document.title = oldTitle;
  }

  function exportCurrent(kind) {
    const list = currentFiltered();
    if (!list.length) { toast("当前筛选没有可导出的题目"); return; }
    const mode = state.exportMode;
    const modeLabel = mode === "full" ? "含答案解析" : "仅题目";
    const n = list.length;
    const meta = `范围：${filterLabel()} · 共 ${n} 题 · ${modeLabel} · 整理于 ${dateCompact()}`;
    const base = zipName(["系统解剖学", "筛选", `${n}题`, modeLabel, dateCompact()]);
    if (kind === "csv") {
      downloadText(base + ".csv", questionsToCsv(list, mode), "text/csv;charset=utf-8");
    } else if (kind === "word") {
      downloadText(base + ".doc", questionsToWordHtml(list, mode, meta), "application/msword;charset=utf-8");
    } else if (kind === "md") {
      downloadText(base + ".md", questionsToMarkdown(list, mode, meta), "text/markdown;charset=utf-8");
    } else if (kind === "json") {
      downloadText(base + ".json", questionsToJson(list, mode), "application/json;charset=utf-8");
    } else if (kind === "print") {
      printQuestions(list, mode);
    }
    if (kind !== "print") toast(`已开始下载：${base}.${kind === "word" ? "doc" : kind}`);
  }

  function exportSet(set, kind, label) {
    const qs = ALL.filter(q => set.has(q.id));
    if (!qs.length) { toast(`${label}还是空的`); return; }
    const mode = "full";
    const meta = `${label} · 共 ${qs.length} 题 · 含答案解析 · 整理于 ${dateCompact()}`;
    const base = zipName([label, `${qs.length}题`, "含答案解析", dateCompact()]);
    if (kind === "csv") downloadText(base + ".csv", questionsToCsv(qs, mode), "text/csv;charset=utf-8");
    else downloadText(base + ".doc", questionsToWordHtml(qs, mode, meta), "application/msword;charset=utf-8");
    toast(`已开始下载：${base}.${kind === "word" ? "doc" : kind}`);
  }

  /* ---------- events ---------- */
  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function bindFixedControls() {
    $("#heroSearchBtn").addEventListener("click", () => {
      const scope = $("#heroScope").value;
      state.course = scope === "sys1" ? "sys1" : "all";
      state.system = "all"; state.volume = "all"; state.status = "all";
      state.query = $("#heroSearch").value.trim(); state.page = 1;
      $("#searchInput").value = state.query;
      syncFilterControls();
      renderBrowse();
      scrollToSection("search");
    });
    $("#heroSearch").addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); $("#heroSearchBtn").click(); }
    });
    $("#heroSuggest").addEventListener("click", e => {
      const btn = e.target.closest("[data-hero-search]");
      if (!btn) return;
      $("#heroSearch").value = btn.dataset.heroSearch;
      $("#heroSearchBtn").click();
    });
    $("#heroQuiz").addEventListener("click", () => {
      const scope = $("#heroScope").value === "sys1" ? "sys1" : "all";
      if (state.quizActive && !state.quizActive.finished &&
          !confirm("当前有一轮刷题还没完成，开始新的一轮会覆盖它。继续？")) return;
      $("#quizScope").value = scope;
      const ok = startQuizForScope(scope, 20, "random");
      if (ok) scrollToSection("quiz");
    });
    $("#heroStudy").addEventListener("click", () => {
      $("#studyScope").value = $("#heroScope").value === "sys1" ? "sys1" : "all";
      $("#studyScopeHint").textContent = scopeLabel($("#studyScope").value);
      scrollToSection("study");
    });

    $("#courseChips").addEventListener("click", e => {
      const btn = e.target.closest("[data-course]");
      if (btn) setCourse(btn.dataset.course);
    });
    $("#systemChips").addEventListener("click", e => {
      const btn = e.target.closest("[data-system]");
      if (btn) setSystem(btn.dataset.system);
    });
    $("#volumeSelect").addEventListener("change", e => setVolume(e.target.value));
    $("#statusSelect").addEventListener("change", e => {
      state.status = e.target.value; state.page = 1; renderBrowse();
    });
    let searchTimer = null;
    $("#searchInput").addEventListener("input", e => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => setQuery(e.target.value), 120);
    });
    $("#searchClear").addEventListener("click", () => {
      $("#searchInput").value = "";
      setQuery("");
      $("#searchInput").focus();
    });
    $("#browseMode").addEventListener("click", e => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      state.mode = btn.dataset.mode;
      state.page = 1;
      syncFilterControls();
      renderBrowse();
    });
    $("#pager").addEventListener("click", e => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      state.page = Number(btn.dataset.page);
      renderBrowse();
      document.getElementById("questionList").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#exportCsvBtn").addEventListener("click", () => exportCurrent("csv"));
    $("#exportWordBtn").addEventListener("click", () => exportCurrent("word"));
    $("#exportPrintBtn").addEventListener("click", () => exportCurrent("print"));
    $("#exportMode").addEventListener("click", e => {
      const btn = e.target.closest("[data-mode]");
      if (!btn) return;
      state.exportMode = btn.dataset.mode;
      syncFilterControls();
      toast(state.exportMode === "full" ? "当前筛选导出：含答案解析" : "当前筛选导出：仅题目");
    });

    $("#quizStart").addEventListener("click", () => {
      const scope = $("#quizScope").value;
      const count = $("#quizCount").value;
      const order = $("#quizOrder").value;
      if (state.quizActive && !state.quizActive.finished &&
          !confirm("当前有一轮刷题还没完成，开始新的一轮会覆盖它。继续？")) return;
      if (startQuizForScope(scope, count, order)) scrollToSection("quiz");
    });
    $("#quizScope").addEventListener("change", () => {
      $("#quizScopeHint").textContent = scopeLabel($("#quizScope").value);
    });
    $("#quizResume").addEventListener("click", () => {
      if (!storage.quizSession) return;
      state.quizActive = clone(storage.quizSession);
      renderQuiz();
    });
    $("#quizExit").addEventListener("click", () => {
      if (!confirm("退出后本轮刷题进度会清空，确定退出？")) return;
      state.quizActive = null;
      storage.quizSession = null;
      persist();
      renderQuizIdle();
    });

    $("#studyStart").addEventListener("click", () => {
      const scope = $("#studyScope").value;
      const order = $("#studyOrder").value;
      if (state.studyActive && !state.studyActive.finished &&
          !confirm("当前有一轮背题还没完成，开始新一轮会覆盖它。继续？")) return;
      if (startStudyForScope(scope, order)) scrollToSection("study");
    });
    $("#studyScope").addEventListener("change", () => {
      $("#studyScopeHint").textContent = scopeLabel($("#studyScope").value);
    });
    $("#studyResume").addEventListener("click", () => {
      if (!storage.studySession) return;
      state.studyActive = clone(storage.studySession);
      renderStudy();
    });

    $$("#mineTabs [data-tab]").forEach(btn => btn.addEventListener("click", () => setMineTab(btn.dataset.tab)));
    $$('.main-nav a[data-mine-tab]').forEach(a => a.addEventListener("click", () => setMineTab(a.dataset.mineTab)));
    $("#mineQuiz").addEventListener("click", () => {
      const set = state.mineTab === "wrong" ? storage.wrong : storage.fav;
      if (!set.size) { toast("这一组还是空的"); return; }
      if (state.quizActive && !state.quizActive.finished &&
          !confirm("当前有一轮刷题还没完成，开始这一组会覆盖它。继续？")) return;
      const label = state.mineTab === "wrong" ? "错题本" : "收藏";
      beginQuiz(questionsForScope(state.mineTab === "wrong" ? "wrong" : "fav"), label, "seq");
      scrollToSection("quiz");
    });
    $("#mineStudy").addEventListener("click", () => {
      const set = state.mineTab === "wrong" ? storage.wrong : storage.fav;
      if (!set.size) { toast("这一组还是空的"); return; }
      if (state.studyActive && !state.studyActive.finished &&
          !confirm("当前有一轮背题还没完成，开始这一组会覆盖它。继续？")) return;
      const label = state.mineTab === "wrong" ? "错题本" : "收藏";
      beginStudy(questionsForScope(state.mineTab === "wrong" ? "wrong" : "fav"), label, "seq");
      scrollToSection("study");
    });
    $("#mineExportCsv").addEventListener("click", () => exportSet(state.mineTab === "wrong" ? storage.wrong : storage.fav, "csv", state.mineTab === "wrong" ? "错题本" : "收藏"));
    $("#mineExportWord").addEventListener("click", () => exportSet(state.mineTab === "wrong" ? storage.wrong : storage.fav, "word", state.mineTab === "wrong" ? "错题本" : "收藏"));
    $("#mineClear").addEventListener("click", () => {
      const label = state.mineTab === "wrong" ? "错题本" : "收藏";
      const set = state.mineTab === "wrong" ? storage.wrong : storage.fav;
      if (!set.size) { toast(`${label}已经是空的`); return; }
      if (!confirm(`清空${label}（${set.size} 题）？`)) return;
      set.clear();
      persist();
      updateCounts();
      renderMine();
      renderBrowse();
      toast(`${label}已清空`);
    });

    $("#exportCurrentCsv").addEventListener("click", () => exportCurrent("csv"));
    $("#exportCurrentWord").addEventListener("click", () => exportCurrent("word"));
    $("#exportCurrentMd").addEventListener("click", () => exportCurrent("md"));
    $("#exportCurrentJson").addEventListener("click", () => exportCurrent("json"));
    $("#exportCurrentPrint").addEventListener("click", () => exportCurrent("print"));
    $("#exportWrongCsv").addEventListener("click", () => exportSet(storage.wrong, "csv", "错题本"));
    $("#exportWrongWord").addEventListener("click", () => exportSet(storage.wrong, "word", "错题本"));
    $("#exportFavCsv").addEventListener("click", () => exportSet(storage.fav, "csv", "收藏"));
    $("#exportFavWord").addEventListener("click", () => exportSet(storage.fav, "word", "收藏"));

    document.addEventListener("click", e => {
      const el = e.target.closest("[data-action]");
      if (!el) return;
      const action = el.dataset.action;
      const id = el.dataset.id;
      if (action === "browse-opt") {
        const q = BY_ID.get(id);
        if (!q) return;
        const st = state.browseSel.get(id);
        if (st?.revealed) return;
        const selected = el.dataset.opt;
        const correct = selected === q.answer;
        state.browseSel.set(id, { selected, revealed: true });
        if (correct) {
          if (storage.wrong.has(id)) storage.wrong.delete(id);
        } else {
          storage.wrong.add(id);
          storage.mastered.delete(id);
        }
        persist();
        updateCounts();
        renderBrowse();
        toast(correct ? "回答正确" : `答错了，正确答案 ${q.answer}，已加入错题本`);
      } else if (action === "browse-reveal") {
        state.browseSel.set(id, { selected: null, revealed: true });
        renderBrowse();
      } else if (action === "browse-reset") {
        state.browseSel.delete(id);
        renderBrowse();
      } else if (action === "toggle-fav") {
        if (storage.fav.has(id)) storage.fav.delete(id); else storage.fav.add(id);
        persist(); updateCounts(); renderBrowse(); renderMine();
        toast(storage.fav.has(id) ? "已收藏" : "已取消收藏");
      } else if (action === "toggle-wrong") {
        if (storage.wrong.has(id)) storage.wrong.delete(id); else storage.wrong.add(id);
        if (storage.wrong.has(id)) storage.mastered.delete(id);
        persist(); updateCounts(); renderBrowse(); renderMine();
        toast(storage.wrong.has(id) ? "已加入错题本" : "已移出错题本");
      } else if (action === "mine-remove") {
        const kind = el.dataset.kind === "fav" ? "fav" : "wrong";
        const set = kind === "fav" ? storage.fav : storage.wrong;
        set.delete(id);
        persist(); updateCounts(); renderMine(); renderBrowse();
        toast(kind === "fav" ? "已移出收藏" : "已移出错题本");
      } else if (action === "quiz-opt") {
        answerQuiz(el.dataset.opt);
      } else if (action === "quiz-next") {
        nextQuiz();
      } else if (action === "quiz-idle") {
        state.quizActive = null;
        state.quizResultWrongIds = null;
        renderQuizIdle();
      } else if (action === "quiz-retry") {
        const ids = state.quizResultWrongIds || [];
        if (ids.length) beginQuiz(ids, "本轮错题", "seq");
      } else if (action === "study-reveal") {
        revealStudy();
      } else if (action === "study-known") {
        finishStudyStep(true);
      } else if (action === "study-unknown") {
        finishStudyStep(false);
      } else if (action === "study-exit") {
        if (!confirm("退出后本轮背题进度会清空，确定退出？")) return;
        state.studyActive = null;
        storage.studySession = null;
        persist();
        renderStudyIdle();
      } else if (action === "study-idle") {
        state.studyActive = null;
        renderStudyIdle();
      } else if (action === "study-again") {
        const ids = state.studyResultData?.ids || [];
        if (ids.length) beginStudy(ids, "再背一轮", "seq");
      } else if (action === "study-unknown-again") {
        const ids = state.studyResultData?.unknownIds || [];
        if (ids.length) beginStudy(ids, "重背不会的", "seq");
      }
    });

    document.addEventListener("keydown", e => {
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "select" || tag === "textarea" || e.target?.isContentEditable) return;
      const active = state.quizActive;
      if (!active || active.finished || $("#quizPlay").hidden) return;
      const q = currentQuizQuestion();
      if (!q) return;
      const ans = currentQuizAnswer();
      if (ans) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nextQuiz(); }
        return;
      }
      const key = e.key.toLowerCase();
      const idx = ["a", "b", "c", "d", "e"].indexOf(key);
      const num = ["1", "2", "3", "4", "5"].indexOf(e.key);
      if (idx >= 0) { e.preventDefault(); answerQuiz(LETTERS[idx]); }
      else if (num >= 0) { e.preventDefault(); answerQuiz(LETTERS[num]); }
    });
  }

  /* ---------- init ---------- */
  function init() {
    loadStorage();
    initControls();
    updateCounts();
    syncFilterControls();
    renderBrowse();
    renderQuizIdle();
    renderStudyIdle();
    renderMine();
    bindFixedControls();
    updateCounts();
    if (location.protocol === "file:") {
      $$("#export a[download]").forEach(a => {
        a.target = "_blank";
        a.rel = "noopener";
      });
      const note = document.querySelector(".export-note");
      if (note) {
        note.textContent += " 当前以 file:// 打开，整本 PDF / DOCX / CSV 可能会在新标签中打开；用本地 HTTP 服务或 GitHub Pages 可启用一键下载。";
      }
    }
  }

  init();
})();
