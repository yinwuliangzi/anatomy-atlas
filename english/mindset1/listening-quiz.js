(() => {
  const D = window.MINDSET1_LISTENING_TEXT; if (!D) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s);
  const KEY = "mindset1-listening-text-quiz-v1";
  let mastered = new Set();
  try { mastered = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (_) {}
  let ui = 0, pi = 0, revealed = false;
  const total = D.units.reduce((n,u) => n + u.pageTexts.length, 0);
  const pageId = () => `u${D.units[ui].unit}-${pi}`;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...mastered])); } catch (_) {} };
  function renderChips() {
    $("#unitChips").innerHTML = D.units.map((u,i) => `<button class="chip${i===ui?" active":""}" data-unit="${i}" type="button">Unit ${u.unit} ${esc(u.title)}</button>`).join("") + `<button class="chip" id="randomPage" type="button">随机一页</button>`;
  }
  function render() {
    const u = D.units[ui]; const id = pageId(); const p = u.pageTexts[pi];
    $("#progressText").textContent = `Unit ${u.unit} · 第 ${pi+1} 页 / 共 ${u.pageTexts.length} 页`;
    $("#masteredCount").textContent = mastered.size;
    $("#stage").innerHTML = `<div class="quiz-question text-page-block${mastered.has(id)?" mastered":""}">
        <div class="tcaption">Unit ${u.unit} · ${esc(u.title)} · 文字原题页 ${pi+1}/${u.pageTexts.length}${mastered.has(id) ? " · 已会" : ""}</div>
        <div class="text-page">${esc(p.text)}</div>
      </div>
      <aside class="quiz-side"><h2>${esc(u.title)}</h2><p class="sub">Unit ${u.unit} · 第 ${pi+1} / ${u.pageTexts.length} 页</p>
        <p class="model-text">先做题；再看答案。答案页含本单元其他技能，找 <b>LISTENING</b> 部分。</p>
        <div class="btns"><button class="primary" id="showAns" type="button">看答案（文字）</button><button id="nextPage" type="button">下一页 →</button><button id="again" type="button">重新开始本单元</button></div>
        <div id="ansBox" class="quiz-answer${revealed?" open":""}"><div class="ans-note">官方答案页 · 文字版</div>${u.answers.map((a,i) => `<div class="tcaption">官方答案 · PDF p.${a.pdfPage}</div><div class="text-answer">${esc(a.text)}</div>`).join("")}<div class="ans-note">答案页含 Reading / Writing / Speaking；注意只看 LISTENING。</div></div>
        <div class="btns"><button id="markGood" type="button"${revealed?"":" disabled"}>会了</button><button id="markAgain" type="button"${revealed?"":" disabled"}>再练</button></div>
        <p class="sub" style="margin:8px 0 0"><a href="${esc(u.transcript || 'transcripts.html#t-'+u.unit)}">听力原文 →</a> · <a href="listening-original.html#lo-${u.unit}">原题文字 →</a></p>
      </aside>`;
    bind();
  }
  function bind() {
    $("#showAns").addEventListener("click", () => { revealed = true; $("#ansBox").classList.add("open"); $("#markGood").disabled = false; $("#markAgain").disabled = false; });
    $("#nextPage").addEventListener("click", next);
    $("#again").addEventListener("click", () => { pi = 0; revealed = false; render(); });
    $("#markGood").addEventListener("click", () => { mastered.add(pageId()); save(); next(); });
    $("#markAgain").addEventListener("click", () => { mastered.delete(pageId()); save(); next(); });
  }
  function next() {
    const u = D.units[ui];
    if (pi < u.pageTexts.length - 1) { pi++; revealed = false; render(); }
    else if (ui < D.units.length - 1) { ui++; pi = 0; revealed = false; renderChips(); render(); }
    else { ui = 0; pi = 0; revealed = false; renderChips(); render(); }
  }
  function random() {
    const n = D.units[ui].pageTexts.length; if (n > 1) { let x; do { x = Math.floor(Math.random()*n); } while (x === pi); pi = x; }
    revealed = false; render();
  }
  $("#unitChips").addEventListener("click", e => {
    if (e.target.closest("#randomPage")) { random(); return; }
    const b = e.target.closest("[data-unit]"); if (!b) return;
    ui = Number(b.dataset.unit); pi = 0; revealed = false; renderChips(); render();
  });
  document.addEventListener("keydown", e => {
    if (e.key === " ") { e.preventDefault(); if (revealed) { revealed = false; $("#ansBox").classList.remove("open"); $("#markGood").disabled = true; $("#markAgain").disabled = true; } else $("#showAns").click(); }
    else if (e.key === "ArrowRight") { next(); }
    else if (e.key.toLowerCase() === "r") { random(); }
  });
  renderChips(); render();
})();
