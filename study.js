(() => {
  "use strict";

  const DATA = window.ANATOMY_DATA;
  const CONTENT = window.STUDY_CONTENT;
  if (!DATA || !CONTENT) {
    document.body.insertAdjacentHTML("afterbegin", '<div class="empty">学习内容没有加载成功。</div>');
    return;
  }

  const POOL = DATA.questions.filter(q => q.inSys1);
  const BY_ID = new Map(POOL.map(q => [q.id, q]));
  const POOL_IDS = new Set(BY_ID.keys());
  const VOL_BY_NUM = new Map(DATA.volumes.map(v => [v.vol, v]));
  const LETTERS = ["A", "B", "C", "D", "E"];
  const SYS_CLASS = {
    "运动系统": "sys-locomotor",
    "呼吸系统": "sys-resp",
    "脉管系统": "sys-vascular",
    "神经系统": "sys-nerve",
    "消化系统": "sys-digest",
    "泌尿、生殖系统": "sys-uro"
  };
  const INTERVALS = [0, 1, 2, 4, 7, 15, 30];
  const DAY = 24 * 60 * 60 * 1000;
  const KEY = "anatomy-study-v1";

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  const tag = q => `<span class="tag ${SYS_CLASS[q.system] || "sys-locomotor"}">${esc(q.system)}</span>`;
  const volLabel = vol => VOL_BY_NUM.get(vol)?.short || `第${vol}卷`;

  const store = {
    cards: {},
    wrong: new Set(),
    newDoneToday: 0,
    day: "",
    newPerDay: 20
  };
  let session = null;
  let toastTimer = null;

  function todayStr() {
    const d = new Date();
    const p = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function toast(msg) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        cards: store.cards,
        wrong: [...store.wrong],
        newDoneToday: store.newDoneToday,
        day: store.day,
        newPerDay: store.newPerDay
      }));
    } catch (err) { /* sandboxed preview: progress stays in memory */ }
  }
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d.cards === "object") {
        for (const [id, c] of Object.entries(d.cards)) {
          if (!POOL_IDS.has(id) || !c) continue;
          store.cards[id] = {
            box: Math.max(0, Math.min(6, Number(c.box) || 0)),
            seen: !!c.seen,
            due: Number(c.due) || 0
          };
        }
      }
      if (Array.isArray(d?.wrong)) store.wrong = new Set(d.wrong.filter(id => POOL_IDS.has(id)));
      store.newDoneToday = Math.max(0, Number(d?.newDoneToday) || 0);
      store.newPerDay = Math.max(5, Number(d?.newPerDay) || 20);
      store.day = typeof d?.day === "string" ? d.day : "";
    } catch (err) { /* no local storage */ }
  }
  function ensureDay() {
    const today = todayStr();
    if (store.day !== today) {
      store.day = today;
      store.newDoneToday = 0;
      save();
    }
  }
  function cardOf(id) {
    const c = store.cards[id];
    return c ? c : { box: 0, seen: false, due: 0 };
  }
  function getStats() {
    const now = Date.now();
    let unseen = 0, due = 0, learning = 0, mastered = 0;
    for (const q of POOL) {
      const c = cardOf(q.id);
      if (!c.seen) { unseen += 1; continue; }
      if (c.due <= now) due += 1;
      if (c.box >= 3) mastered += 1; else learning += 1;
    }
    return {
      unseen, due, learning, mastered,
      wrong: store.wrong.size,
      newRemaining: Math.max(0, store.newPerDay - store.newDoneToday),
      total: POOL.length
    };
  }

  function renderStatic() {
    const hero = CONTENT.hero;
    $("#heroEyebrow").textContent = hero.eyebrow;
    $("#heroTitle").textContent = hero.title;
    $("#heroTitleEm").textContent = hero.titleEm;
    $("#heroLead").textContent = hero.lead;
    $("#diagnosisCardTitle").textContent = hero.diagnosisTitle;
    $("#diagnosisRows").innerHTML = hero.diagnosisRows.map(([k, v]) =>
      `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    $("#diagnosisNote").textContent = hero.diagnosisNote;

    const diag = CONTENT.diagnosis;
    $("#diagnosisBody").innerHTML =
      `<div class="diagnosis-lead">` + diag.paras.map(p => `<p>${esc(p)}</p>`).join("") + `</div>` +
      `<div class="diagnosis-inherit">${esc(diag.inheritance)}</div>` +
      `<h3 class="subhead">${esc(diag.subtasksTitle)}</h3>` +
      `<table class="study-table"><thead><tr>` +
      ["#", "子任务", "输入", "输出", "练法 / 判别点"].map(h => `<th>${esc(h)}</th>`).join("") +
      `</tr></thead><tbody>` +
      diag.subtasks.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("") +
      `</tbody></table>` +
      `<div class="two-cards">` + diag.twoSides.map(([title, ...paras]) =>
        `<div class="two-card"><h4>${esc(title)}</h4>` + paras.map(p => `<p>${esc(p)}</p>`).join("") + `</div>`).join("") +
      `</div>` +
      `<h3 class="subhead">${esc(diag.pitfallsTitle)}</h3>` +
      `<ul class="pitfalls">` + diag.pitfalls.map(p => `<li>${esc(p)}</li>`).join("") + `</ul>`;

    $("#mapIntro").textContent = CONTENT.mapIntro;
    $("#systemMap").innerHTML = CONTENT.systems.map(s =>
      `<article class="system-card">` +
        `<div class="system-card-top"><h3>${esc(s.name)}</h3><span class="sys-count">${esc(s.count)} 题</span></div>` +
        `<p class="system-theme">${esc(s.theme)}</p>` +
        `<p class="system-overview">${esc(s.overview)}</p>` +
        `<ul class="vol-list">` + s.volumes.filter(v => v && v[0]).map(v =>
          `<li><span class="vol-name">${esc(v[0])}</span><div><span class="vol-title">${esc(v[1])}</span><span class="vol-gist">${esc(v[2])}</span></div></li>`).join("") + `</ul>` +
        `<p class="memory-line"><b>记忆线</b>${esc(s.memory)}</p>` +
      `</article>`).join("");

    $("#contrasts").innerHTML = CONTENT.contrasts.map(group =>
      `<article class="contrast-card"><h3>${esc(group.system)}</h3>` +
      group.items.map(([a, b, diff]) =>
        `<div class="contrast-row"><div class="contrast-pair">${esc(a)}<i>VS</i>${esc(b)}</div>` +
        `<p class="contrast-diff">${esc(diff)}</p></div>`).join("") + `</article>`).join("");

    $("#flowBody").innerHTML = `<ol class="flow-steps">` + CONTENT.flow.map(([num, title, text]) =>
      `<li class="flow-step"><span class="flow-num">${esc(num)}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></li>`).join("") + `</ol>`;

    const plan = CONTENT.plan;
    const valid = CONTENT.validation;
    $("#planBody").innerHTML =
      `<div class="info-card">` +
        `<h3>${esc(plan.title)}</h3>` +
        `<ul>${plan.lines.map(line => `<li>${esc(line)}</li>`).join("")}</ul>` +
        `<table class="study-table plan-table"><tbody>` +
        plan.table.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("") +
        `</tbody></table>` +
        `<span class="microcopy">${esc(plan.note)}</span>` +
      `</div>` +
      `<div class="info-card validation-card">` +
        `<h3>${esc(valid.title)}</h3>` +
        `<ul>${valid.items.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` +
        `<span class="microcopy">${esc(valid.method)}</span>` +
      `</div>`;
  }

  function renderStats() {
    const s = getStats();
    $("#statNew").textContent = s.unseen;
    $("#statDue").textContent = s.due;
    $("#statLearning").textContent = s.learning;
    $("#statMastered").textContent = s.mastered;
    $("#statWrong").textContent = s.wrong;
    $("#masteredStat").textContent = s.mastered;
    const hint = $("#srsHint");
    if (hint) {
      hint.textContent = `今日新题还剩 ${s.newRemaining} 道（每天 ${store.newPerDay} 道） · 今日到期 ${s.due} 道 · 已掌握 ${s.mastered}/${s.total}`;
    }
    const sel = $("#newPerDay");
    if (sel && String(store.newPerDay) !== sel.value) sel.value = String(store.newPerDay);
  }

  function setBusy(busy) {
    ["#srsStart", "#srsReset", "#newPerDay"].forEach(sel => {
      const el = $(sel);
      if (el) el.disabled = busy;
    });
  }

  function showPanel(which) {
    ["#srsIdle", "#srsPlay", "#srsDone"].forEach(sel => {
      const el = $(sel);
      if (el) el.hidden = sel !== which;
    });
  }

  function renderIdle() {
    session = null;
    setBusy(false);
    showPanel("#srsIdle");
    renderStats();
  }

  function buildQueue() {
    ensureDay();
    const now = Date.now();
    const due = [];
    const fresh = [];
    for (const q of POOL) {
      const c = cardOf(q.id);
      if (c.seen) {
        if (c.due <= now) due.push(q);
      } else {
        fresh.push(q);
      }
    }
    const newRemaining = Math.max(0, store.newPerDay - store.newDoneToday);
    const chosenNew = fresh.slice(0, newRemaining);
    return {
      due: due.map(q => q.id),
      fresh: chosenNew.map(q => q.id),
      ids: [...due, ...chosenNew].map(q => q.id)
    };
  }

  function startSession() {
    const queue = buildQueue();
    if (!queue.ids.length) {
      if (queue.due.length === 0 && store.newDoneToday >= store.newPerDay) {
        toast("今天的新题配额已经完成，当前没有到期复习。明天再来，或调大每天新题。");
      } else {
        toast("现在没有待背的题。");
      }
      renderIdle();
      return;
    }
    session = {
      ids: queue.ids,
      pos: 0,
      currentSelected: null,
      currentCorrect: null,
      history: [],
      requeued: new Set(),
      dueCount: queue.due.length,
      newCount: queue.fresh.length
    };
    setBusy(true);
    showPanel("#srsPlay");
    renderCard();
  }

  function currentQuestion() {
    if (!session) return null;
    return BY_ID.get(session.ids[session.pos]) || null;
  }

  function renderCard() {
    if (!session) { renderIdle(); return; }
    const q = currentQuestion();
    if (!q) { finishSession(); return; }
    const answered = session.currentSelected !== null;
    const correctCount = session.history.filter(h => h.correct).length;
    const totalAttempts = session.history.length;
    const n = session.ids.length;
    $("#srsProgressText").textContent = `第 ${session.pos + 1} / ${n} 题 · 带背队列`;
    $("#srsScore").textContent = `答对 ${correctCount} / ${totalAttempts}`;
    $("#srsProgressBar").style.width = `${((session.pos + (answered ? 1 : 0)) / n) * 100}%`;
    const options = LETTERS.map(ch => {
      let cls = "opt";
      if (answered) {
        if (ch === q.answer) cls += " is-correct";
        else if (ch === session.currentSelected) cls += " is-wrong";
      }
      return `<button class="${cls}" type="button" ${answered ? "disabled" : ""} data-srs-opt="${ch}" data-id="${esc(q.id)}">` +
        `<span class="opt-letter">${ch}</span><span class="opt-text">${esc(q.options[ch])}</span></button>`;
    }).join("");
    const answer = answered ? `<div class="answer-box ${session.currentCorrect ? "correct" : ""}">` +
      `<div class="answer-line"><span class="answer-key ${session.currentCorrect ? "correct" : ""}">【答案】${esc(q.answer)}</span>` +
      `<span>${session.currentCorrect ? "回答正确" : "答错了，已加入错题；错题会在本轮末尾再出现一次"}</span></div>` +
      `<div class="explain">${esc(q.explanation)}</div>` +
      (q.note ? `<div class="note-line">整理注记：${esc(q.note)}</div>` : "") +
      `</div>` : "";
    const nav = answered
      ? `<div class="quiz-nav"><span class="quiz-nav-left">${session.currentCorrect ? "记住这一对" : "先记住正确项，等会儿再选一次"}</span>` +
        `<button class="btn primary" type="button" data-srs-next>${session.pos === n - 1 ? "完成本轮" : "下一题 →"}</button></div>`
      : `<div class="quiz-nav"><span class="quiz-nav-left">先选 A–E，再看答案</span><span class="microcopy">错题本轮末尾再出现一次</span></div>`;
    $("#srsBody").innerHTML = `<article class="q-card">` +
      `<div class="q-head"><span class="q-id">${esc(q.id.replace("-", " / "))}</span>${tag(q)}` +
      `<span class="q-vol">第${q.vol}卷 · ${esc(volLabel(q.vol))}</span></div>` +
      `<p class="q-stem">${esc(q.stem)}</p>` +
      `<div class="options">${options}</div>` +
      answer + nav + `</article>`;
  }

  function answerCard(opt) {
    if (!session || session.currentSelected !== null) return;
    const q = currentQuestion();
    if (!q) return;
    const wasNew = !cardOf(q.id).seen;
    const correct = opt === q.answer;
    const c = cardOf(q.id);
    if (wasNew) store.newDoneToday += 1;
    c.seen = true;
    if (correct) {
      c.box = Math.min((c.box || 0) + 1, 6);
      c.due = Date.now() + INTERVALS[c.box] * DAY;
      store.wrong.delete(q.id);
    } else {
      c.box = 0;
      c.due = Date.now();
      store.wrong.add(q.id);
    }
    store.cards[q.id] = c;
    session.currentSelected = opt;
    session.currentCorrect = correct;
    session.history.push({ id: q.id, selected: opt, correct });
    if (!correct && !session.requeued.has(q.id)) {
      session.requeued.add(q.id);
      session.ids.push(q.id);
    }
    save();
    renderStats();
    renderCard();
  }

  function nextCard() {
    if (!session || session.currentSelected === null) return;
    session.pos += 1;
    session.currentSelected = null;
    session.currentCorrect = null;
    if (session.pos >= session.ids.length) finishSession();
    else renderCard();
  }

  function finishSession() {
    if (!session) return;
    const attempts = session.history.length;
    const correct = session.history.filter(h => h.correct).length;
    const pct = attempts ? Math.round(correct / attempts * 100) : 0;
    const s = getStats();
    $("#srsDone").innerHTML = `<p class="eyebrow">SESSION COMPLETE</p>` +
      `<h3 class="result-title">本轮带背完成</h3>` +
      `<p class="result-score">${pct}%</p>` +
      `<p class="result-line">答对 ${correct} / ${attempts} 次（含错题重做）；新学 ${session.newCount} 题，到期复习 ${session.dueCount} 题；错题 ${s.wrong} 题。</p>` +
      `<p class="microcopy">今天的到期题清完后，明天会按 1、2、4、7、15 天的时间表再出现。错题也会留着。</p>` +
      `<div class="result-actions"><button class="btn primary" type="button" data-srs-action="again">再开一轮</button>` +
      `<a class="btn" href="#map">看理解地图</a>` +
      `<a class="btn" href="index.html#quiz">去题库做整卷</a></div>`;
    session = null;
    setBusy(false);
    showPanel("#srsDone");
    renderStats();
  }

  function bind() {
    $("#srsStart").addEventListener("click", startSession);
    $("#srsExit").addEventListener("click", () => {
      if (!session) return;
      if (!confirm("退出后本轮队列会结束，已答题的进度会保存。继续退出？")) return;
      renderIdle();
    });
    $("#srsReset").addEventListener("click", () => {
      if (session) { toast("先退出或完成当前一轮，再重置。"); return; }
      if (!confirm("重置 404 题的全部带背进度（已背、到期、错题都会清空）？")) return;
      store.cards = {};
      store.wrong = new Set();
      store.newDoneToday = 0;
      store.day = todayStr();
      save();
      renderIdle();
      toast("带背进度已重置");
    });
    $("#newPerDay").addEventListener("change", e => {
      if (session) { e.target.value = String(store.newPerDay); return; }
      store.newPerDay = Math.max(5, Number(e.target.value) || 20);
      save();
      renderStats();
    });
    $("#srsBody").addEventListener("click", e => {
      const opt = e.target.closest("[data-srs-opt]");
      if (opt) {
        if (session && !session.currentSelected) answerCard(opt.dataset.srsOpt);
        return;
      }
      if (e.target.closest("[data-srs-next]")) nextCard();
    });
    $("#srsDone").addEventListener("click", e => {
      if (e.target.closest('[data-srs-action="again"]')) startSession();
    });
  }

  function init() {
    load();
    ensureDay();
    renderStatic();
    renderStats();
    showPanel("#srsIdle");
    const sel = $("#newPerDay");
    if (sel) sel.value = String(store.newPerDay);
    bind();
  }

  init();
})();
