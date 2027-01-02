(() => {
  const D = window.MINDSET1_LISTENING_CARDS; if (!D) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const KEY = "mindset1-listening-cards-v1";
  let mastered = new Set(); try { mastered = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (_) {}
  let ui = 0, ii = 0, revealed = false, result = "", selectFilled = false;
  const total = D.units.reduce((n,u) => n + u.items.length, 0);
  const id = () => `u${D.units[ui].unit}-q${ii}`;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...mastered])); } catch (_) {} };
  const norm = s => String(s).toLowerCase().replace(/[’']/g,"").replace(/:/g,".").replace(/[^a-z0-9\u4e00-\u9fff.]+/g," ").replace(/\s+/g," ").trim();
  function correct(user, answer) {
    const u = norm(user); if (!u) return false;
    if (/^[A-J]\s/.test(answer) && u.length === 1) return u === answer[0].toLowerCase();
    const cands = answer.split("/").map(norm).filter(Boolean);
    return cands.some(c => u === c || (u.length >= 2 && (u.includes(c) || c.includes(u))));
  }
  function unitChips() {
    $("#unitChips").innerHTML = D.units.map((u,i) => `<button class="chip${i===ui?" active":""}" data-unit="${i}" type="button">Unit ${u.unit} ${esc(u.title)}</button>`).join("") + `<button class="chip" id="randomQ" type="button">随机一题</button>`;
  }
  function questionChips() {
    const u = D.units[ui];
    $("#qChips").innerHTML = u.items.map((q,i) => `<button class="chip${i===ii?" active":""}" data-q="${i}" type="button" title="${esc(q.q)}">Q${i+1}</button>`).join("");
  }
  function fillSelect() {
    $("#questionSelect").innerHTML = D.units.flatMap((u,ui2) => u.items.map((q,i) => `<option value="${ui2}:${i}">U${u.unit} Q${i+1} · ${esc(q.q.slice(0,55))}</option>`)).join("");
  }
  function syncSelect() { $("#questionSelect").value = `${ui}:${ii}`; }
  function render() {
    const u = D.units[ui], q = u.items[ii], pid = id();
    $("#progressText").textContent = `Unit ${u.unit} · 第 ${ii+1} 题 / 共 ${u.items.length} 题`;
    $("#masteredCount").textContent = mastered.size;
    const opts = (q.options || []).map(o => { const m = o.match(/^([A-F])\.?\s*(.*)$/); return `<button class="option" type="button" data-choice="${m ? m[1] : ""}">${m ? `<b>${esc(m[1])}</b><span>${esc(m[2])}</span>` : `<span>${esc(o)}</span>`}</button>`; }).join("");
    $("#stage").innerHTML = `<article class="card-question${mastered.has(pid)?" mastered":""}">
        <div class="unitline">EXAM SKILLS · Unit ${u.unit} · ${esc(u.title)} · Q${String(ii+1).padStart(2,"0")}</div>
        <h2>${esc(u.title)}</h2>
        <p class="qtext">${esc(q.q)}</p>
        ${opts ? `<div class="options">${opts}</div>` : `<div class="fill-wrap"><input id="fillInput" type="text" autocomplete="off" placeholder="在这里输入答案，再点检查"><button id="checkFill" type="button">检查答案</button></div>`}
      </article>
      <aside class="card-side"><h3>这题</h3><p class="sub">${q.options ? "点一个选项；选完立即判断。" : "输入答案；点“检查答案”。"}</p>
        <div class="btns"><button id="showAns" type="button">直接看答案</button><button id="prevQ" type="button">← 上一题</button><button id="nextQ" type="button">下一题 →</button><button id="restart" type="button">本单元第 1 题</button></div>
        <div id="ansBox" class="answer-box${revealed?" open":""}">
          <div id="resultLine" class="result-line">${esc(result)}</div>
          <div class="answer-line"><b>正确答案</b>${esc(q.answer)}</div>
          <div class="quote"><span class="qlabel">原文对应（摘录）</span>${esc(q.quote)}</div>
        </div>
        <div class="btns"><button id="good" type="button"${revealed?"":" disabled"}>会了</button><button id="again" type="button"${revealed?"":" disabled"}>再练</button></div>
        <p class="sub" style="margin:8px 0 0"><a href="transcripts.html#t-${u.unit}">完整听力原文 →</a> · <a href="listening-original.html#lo-${u.unit}">文字原题 →</a></p>
      </aside>`;
    questionChips(); unitChips(); if (!selectFilled) { fillSelect(); selectFilled = true; } syncSelect(); bind();
  }
  function bind() {
    $$(".card-question .option").forEach(b => b.addEventListener("click", () => {
      if (revealed) return;
      const q = D.units[ui].items[ii];
      const chosen = b.dataset.choice; const ok = chosen === q.answer;
      revealed = true; result = ok ? "正确" : `错了：你选了 ${chosen}`;
      $$(".card-question .option").forEach(x => { x.disabled = true; if (x.dataset.choice === q.answer) x.classList.add("correct"); if (x.dataset.choice === chosen && !ok) x.classList.add("wrong"); });
      $("#ansBox").classList.add("open"); $("#resultLine").textContent = result; $("#good").disabled = false; $("#again").disabled = false;
    }));
    const fill = $("#checkFill");
    if (fill) {
      const check = () => { if (revealed) return; const q = D.units[ui].items[ii]; const user = $("#fillInput").value; const ok = correct(user, q.answer); revealed = true; result = ok ? "正确" : `错了，你的答案：${user || "（空）"}`; if (!ok) result += `；正确答案：${q.answer}`; $("#fillInput").disabled = true; fill.disabled = true; $("#ansBox").classList.add("open"); $("#resultLine").textContent = result; $("#good").disabled = false; $("#again").disabled = false; };
      fill.addEventListener("click", check);
      $("#fillInput").addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    }
    $("#showAns").addEventListener("click", () => { if (revealed) return; revealed = true; result = "答案已显示"; $$(".card-question .option").forEach(x => x.disabled = true); const inp = $("#fillInput"); if (inp) inp.disabled = true; if ($("#checkFill")) $("#checkFill").disabled = true; $("#ansBox").classList.add("open"); $("#resultLine").textContent = result; $("#good").disabled = false; $("#again").disabled = false; });
    $("#nextQ").addEventListener("click", next);
    $("#prevQ").addEventListener("click", prev);
    $("#restart").addEventListener("click", () => { ii = 0; revealed = false; result = ""; render(); });
    $("#good").addEventListener("click", () => { mastered.add(id()); save(); next(); });
    $("#again").addEventListener("click", () => { mastered.delete(id()); save(); next(); });
  }
  function next() {
    const u = D.units[ui];
    if (ii < u.items.length - 1) { ii++; revealed = false; result = ""; render(); }
    else if (ui < D.units.length - 1) { ui++; ii = 0; revealed = false; result = ""; render(); }
    else { ui = 0; ii = 0; revealed = false; result = ""; render(); }
  }
  function prev() {
    const u = D.units[ui];
    if (ii > 0) { ii--; revealed = false; result = ""; render(); }
    else if (ui > 0) { ui--; ii = D.units[ui].items.length - 1; revealed = false; result = ""; render(); }
    else { ii = D.units[ui].items.length - 1; revealed = false; result = ""; render(); }
  }
  function random() {
    const n = D.units[ui].items.length; if (n > 1) { let x; do { x = Math.floor(Math.random()*n); } while (x === ii); ii = x; }
    revealed = false; result = ""; render();
  }
  $("#unitChips").addEventListener("click", e => {
    if (e.target.closest("#randomQ")) { random(); return; }
    const b = e.target.closest("[data-unit]"); if (!b) return;
    ui = Number(b.dataset.unit); ii = 0; revealed = false; result = ""; render();
  });
  $("#qChips").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; ii = Number(b.dataset.q); revealed = false; result = ""; render(); });
  $("#questionSelect").addEventListener("change", e => { const [a,b] = e.target.value.split(":").map(Number); ui = a; ii = b; revealed = false; result = ""; render(); });
  document.addEventListener("keydown", e => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === " ") { e.preventDefault(); if (!revealed) $("#showAns").click(); }
    else if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key.toLowerCase() === "r") random();
  });
  render();
})();
