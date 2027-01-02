(() => {
  const D = window.HISTORY_FULL; if (!D) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const KEY = "history-full-v1";
  let mastered = new Set(); try { mastered = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (_) {}
  let ui = 0, ii = 0, revealed = false, selected = new Set(), selectFilled = false;
  const total = D.units.reduce((n,u) => n + u.items.length, 0);
  const norm = s => String(s).toLowerCase().replace(/[’']/g,"").replace(/:/g,".").replace(/[^a-z0-9\u4e00-\u9fff.]+/g," ").replace(/\s+/g," ").trim();
  const id = () => `u${D.units[ui].unit}-${ii}`;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...mastered])); } catch (_) {} };
  const isMulti = (q) => /\b(TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT)\b/i.test(q.q) || /which are mentioned/i.test(q.q) || /^All\b/i.test(q.answer) || /\ball (these|of the) activities\b/i.test(q.answer) || /^Sentences?\s/i.test(q.answer) || (q.q.includes("/") && /[,;]/.test(q.answer));
  function opts(q) {
    return (q.options || []).map((raw,i) => {
      const m = String(raw).match(/^([A-J])[.)]?\s+(.*)$/);
      return { letter: m ? m[1] : String.fromCharCode(65+i), text: m ? m[2] : String(raw) };
    });
  }
  function correctLetters(q, os) {
    const rawAns = String(q.answer);
    if (/^All\b/i.test(rawAns) || /\ball (these|of the) activities\b/i.test(rawAns)) return new Set(os.map(o => o.letter));
    const set = new Set();
    const parts = rawAns.split(/[\/,;]|\band\b/i).map(s => s.trim()).filter(Boolean);
    const addNum = (num) => { if (Number.isInteger(num) && num >= 1 && num <= os.length) set.add(os[num-1].letter); };
    for (let raw of parts) {
      raw = raw.replace(/^Sentences?\s+/i, '');
      if (/^[A-J]$/i.test(raw)) { set.add(raw.toUpperCase()); continue; }
      if (/^[A-J]\s+/.test(raw)) { set.add(raw[0].toUpperCase()); continue; }
      const m = raw.match(/^(\d+)\b/);
      if (m) { const num = Number(m[1]); if (num <= os.length) { addNum(num); continue; } }
      const n = norm(raw);
      const hit = os.find(o => norm(o.text) === n) || os.find(o => norm(o.text).includes(n) || n.includes(norm(o.text)));
      if (hit) set.add(hit.letter);
    }
    return set;
  }
  function correctFill(user, answer) {
    const u = norm(user); if (!u) return false;
    const cands = String(answer).split("/").map(norm).filter(Boolean);
    return cands.some(c => u === c || (u.length >= 2 && (u.includes(c) || c.includes(u))));
  }
  function unitChips() {
    $("#unitChips").innerHTML = D.units.map((u,i) => `<button class="chip${i===ui?" active":""}" data-unit="${i}" type="button">第 ${u.unit} 章 (${u.items.length})</button>`).join("") + `<button class="chip" id="randomQ" type="button">随机一题</button>`;
  }
  function fillSelect() {
    $("#questionSelect").innerHTML = D.units.flatMap((u,ui2) => u.items.map((q,i) => `<option value="${ui2}:${i}">第${u.unit}章 ${q.exercise || "?"} Q${i+1} · ${esc(q.q.slice(0,65))}</option>`)).join("");
  }
  function setSelected() {
    $$(".card-question .option").forEach(b => {
      const l = b.dataset.letter; b.classList.toggle("selected", selected.has(l));
      b.disabled = revealed;
    });
  }
  function render() {
    const u = D.units[ui], q = u.items[ii], pid = id(), os = opts(q), multi = isMulti(q);
    const ansSet = os.length ? correctLetters(q, os) : new Set();
    $("#progressText").textContent = `第 ${u.unit} 章 · 第 ${ii+1} 题 / 共 ${u.items.length} 题`;
    $("#masteredCount").textContent = mastered.size;
    $("#fullMeta").textContent = `第 ${u.unit} 章 · Section ${q.exercise || "?"} · 类型 ${q.type || "question"}${multi ? " · 多选" : ""}${q.quote ? "" : " · 无额外解析"}`;
    const isBig = q.type === "big";
    const optionsHtml = isBig ? `<div class="big-box">大题：先写出答案要点，再看参考答案。</div>` : os.length ? `<div class="options">${os.map(o => `<button class="option" type="button" data-letter="${esc(o.letter)}"><b>${esc(o.letter)}</b><span>${esc(o.text)}</span></button>`).join("")}</div>` : `<div class="fill-wrap"><input id="fillInput" type="text" autocomplete="off" placeholder="输入答案，再点检查"><button id="checkFill" type="button">检查答案</button></div>`;
    $("#stage").innerHTML = `<article class="card-question${mastered.has(pid)?" mastered":""}">
      <div class="unitline">TEST ${u.unit} · PASSAGE ${esc(q.exercise || "?")} · ${esc(q.type || "")}</div>
      <h2>${esc(u.title)}</h2>
      <p class="qtext">${esc(q.q)}</p>
      ${optionsHtml}
    </article>
    <aside class="card-side"><h3>这题</h3><p class="sub">${isBig ? "大题：先写答案，再看参考答案。" : os.length ? (multi ? "选择所有正确选项，再点检查。" : "选择一个答案，再点检查。") : "输入答案，再点检查。"}</p>
      <div class="btns">${os.length ? `<button class="primary" id="checkOptions" type="button">检查答案</button>` : ""}<button id="showAns" type="button">直接看答案</button><button id="prevQ" type="button">← 上一题</button><button id="nextQ" type="button">下一题 →</button></div>
      <div id="ansBox" class="answer-box${revealed?" open":""}">
        <div id="resultLine" class="result-line"></div>
        <div class="answer-line"><b>正确答案</b>${esc(answerDisplay(q, os))}</div>
        <div class="quote"><span class="qlabel">来源 / 说明</span>${esc(q.quote || "此题为原题文字版；暂无额外解析（来源：原题图）。")}</div>
      </div>
      <div class="btns"><button id="good" type="button"${revealed?"":" disabled"}>会了</button><button id="again" type="button"${revealed?"":" disabled"}>再练</button></div>
      <p class="sub" style="margin:8px 0 0"><a href="index.html">单元复盘 →</a> · <a href="index.html">听力全量 →</a></p>
    </aside>`;
    unitChips(); if (!selectFilled) { fillSelect(); selectFilled = true; } $("#questionSelect").value = `${ui}:${ii}`;
    bind(); setSelected();
    if (revealed) markAnswer(pid, q, ansSet, multi, false, false);
  }
  function markAnswer(pid, q, ansSet, multi, ok, chosen) {
    // colors are handled by check functions; this is a no-op placeholder for render
  }
  function answerDisplay(q, os) {
    if (q.type === "mcq") { const o = os.find(x => x.letter === String(q.answer).trim()); return o ? `${o.letter}. ${o.text}` : q.answer; }
    return q.answer;
  }
  function openAnswer(okText) {
    revealed = true; $("#ansBox").classList.add("open"); $("#resultLine").textContent = okText;
    $$(".card-question .option").forEach(b => b.disabled = true);
    const inp = $("#fillInput"); if (inp) inp.disabled = true; if ($("#checkFill")) $("#checkFill").disabled = true;
    $("#good").disabled = false; $("#again").disabled = false;
  }
  function checkChoice() {
    if (revealed) return; const q = D.units[ui].items[ii], os = opts(q), multi = isMulti(q), set = correctLetters(q, os);
    const chosen = new Set(selected);
    const ok = multi ? (chosen.size === set.size && [...chosen].every(x => set.has(x))) : (chosen.size === 1 && set.has([...chosen][0]));
    $$(".card-question .option").forEach(b => {
      const l = b.dataset.letter; if (set.has(l)) b.classList.add("correct"); else if (chosen.has(l)) b.classList.add("wrong");
    });
    openAnswer(ok ? "正确" : "不完全正确");
  }
  function checkFill() {
    if (revealed) return; const q = D.units[ui].items[ii]; const user = $("#fillInput").value; const ok = correctFill(user, q.answer);
    openAnswer(ok ? "正确" : `错了，你的答案：${user || "（空）"}；正确答案：${q.answer}`);
  }
  function bind() {
    $$(".card-question .option").forEach(b => b.addEventListener("click", () => {
      if (revealed) return; const q = D.units[ui].items[ii], multi = isMulti(q), l = b.dataset.letter;
      if (!multi) selected.clear(); if (selected.has(l) && multi) selected.delete(l); else selected.add(l); setSelected();
    }));
    if ($("#checkOptions")) $("#checkOptions").addEventListener("click", checkChoice);
    if ($("#checkFill")) $("#checkFill").addEventListener("click", checkFill);
    if ($("#fillInput")) $("#fillInput").addEventListener("keydown", e => { if (e.key === "Enter") checkFill(); });
    $("#showAns").addEventListener("click", () => { if (!revealed) { const q = D.units[ui].items[ii]; openAnswer("答案已显示"); $$(".card-question .option").forEach(b => b.classList.add(b.dataset.letter && correctLetters(q, opts(q)).has(b.dataset.letter) ? "correct" : "")); } });
    $("#prevQ").addEventListener("click", prev); $("#nextQ").addEventListener("click", next);
    $("#good").addEventListener("click", () => { mastered.add(id()); save(); next(); });
    $("#again").addEventListener("click", () => { mastered.delete(id()); save(); next(); });
  }
  function next() { const u = D.units[ui]; if (ii < u.items.length-1) { ii++; } else if (ui < D.units.length-1) { ui++; ii = 0; } else { ui = 0; ii = 0; } revealed = false; selected.clear(); render(); }
  function prev() { const u = D.units[ui]; if (ii > 0) { ii--; } else if (ui > 0) { ui--; ii = D.units[ui].items.length-1; } else { ii = D.units[ui].items.length-1; } revealed = false; selected.clear(); render(); }
  function random() { const n = D.units[ui].items.length; if (n > 1) { let x; do { x = Math.floor(Math.random()*n); } while (x === ii); ii = x; } revealed = false; selected.clear(); render(); }
  $("#unitChips").addEventListener("click", e => { if (e.target.closest("#randomQ")) { random(); return; } const b = e.target.closest("[data-unit]"); if (!b) return; ui = Number(b.dataset.unit); ii = 0; revealed = false; selected.clear(); render(); });
  $("#questionSelect").addEventListener("change", e => { const [a,b] = e.target.value.split(":").map(Number); ui = a; ii = b; revealed = false; selected.clear(); render(); });
  document.addEventListener("keydown", e => { if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === " ") { e.preventDefault(); if (!revealed) $("#showAns").click(); } else if (e.key === "ArrowRight") next(); else if (e.key === "ArrowLeft") prev(); else if (e.key.toLowerCase() === "r") random(); });
  render();
})();
