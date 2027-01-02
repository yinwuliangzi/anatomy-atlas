(() => {
  const D = window.MINDSET1_LISTENING_QUIZ; if (!D) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s);
  const KEY = "mindset1-listening-quiz-v1";
  let mastered = new Set();
  try { mastered = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (_) {}
  const total = D.units.reduce((n,u) => n + u.pages.length, 0);
  let ui = 0, pi = 0, revealed = false;
  const pageId = () => `u${D.units[ui].unit}-${pi}`;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...mastered])); } catch (_) {} };

  function renderChips() {
    $("#unitChips").innerHTML = D.units.map((u,i) => `<button class="chip${i===ui?" active":""}" data-unit="${i}" type="button">Unit ${u.unit} ${esc(u.title)}</button>`).join("") + `<button class="chip" id="randomPage" type="button">随机一页</button>`;
  }
  function render() {
    const u = D.units[ui];
    const id = pageId();
    $("#progressText").textContent = `Unit ${u.unit} · 第 ${pi+1} 页 / 共 ${u.pages.length} 页`;
    $("#masteredCount").textContent = mastered.size;
    $("#stage").innerHTML = `<div class="quiz-question${mastered.has(id)?" mastered":""}">
        <img src="${esc(u.pages[pi])}" alt="Unit ${u.unit} 听力原题第 ${pi+1} 页" data-lightbox-src="${esc(u.pages[pi])}" data-lightbox-caption="Unit ${u.unit} ${esc(u.title)} · 听力原题第 ${pi+1} 页" loading="eager">
        <div class="qc">Unit ${u.unit} · ${esc(u.title)} · 原题页 ${pi+1}/${u.pages.length}${mastered.has(id) ? " · 已会" : ""}</div>
      </div>
      <aside class="quiz-side"><h2>${esc(u.title)}</h2><p class="sub">Unit ${u.unit} · 第 ${pi+1} / ${u.pages.length} 页</p>
        <p class="model-text">先做题；再看答案。答案页含本单元其他技能，找 <b>LISTENING</b> 部分。</p>
        <div class="btns"><button class="primary" id="showAns" type="button">看答案</button><button id="nextPage" type="button">下一页 →</button><button id="again" type="button">重新开始本单元</button></div>
        <div id="ansBox" class="quiz-answer${revealed?" open":""}"><div class="ans-note">官方答案页 · 本单元</div>${u.answerPages.map((p,i) => `<img src="${esc(p)}" alt="Unit ${u.unit} 官方答案页 ${i+1}" data-lightbox-src="${esc(p)}" data-lightbox-caption="Unit ${u.unit} 官方答案页 ${i+1}">`).join("")}<div class="ans-note">答案页来自原书附录；含 Reading / Writing / Speaking，注意只看 LISTENING。</div></div>
        <div class="btns"><button id="markGood" type="button"${revealed?"":" disabled"}>会了</button><button id="markAgain" type="button"${revealed?"":" disabled"}>再练</button></div>
        <p class="sub" style="margin:8px 0 0"><a href="${esc(u.transcript)}">听力原文 →</a> · <a href="listening-original.html#lo-${u.unit}">原题页 →</a></p>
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
    if (pi < u.pages.length - 1) { pi++; revealed = false; render(); }
    else if (ui < D.units.length - 1) { ui++; pi = 0; revealed = false; renderChips(); render(); }
    else { pi = 0; revealed = false; ui = 0; renderChips(); render(); }
  }
  function random() {
    const n = D.units[ui].pages.length;
    if (n > 1) { let x; do { x = Math.floor(Math.random()*n); } while (x === pi); pi = x; }
    revealed = false; render();
  }
  $("#unitChips").addEventListener("click", e => {
    if (e.target.closest("#randomPage")) { random(); return; }
    const b = e.target.closest("[data-unit]"); if (!b) return;
    ui = Number(b.dataset.unit); pi = 0; revealed = false; renderChips(); render();
  });
  document.addEventListener("keydown", e => {
    if (e.key === " ") { if (!$("#lightbox").hidden) return; e.preventDefault(); if (revealed) { $("#ansBox").classList.remove("open"); $("#markGood").disabled = true; $("#markAgain").disabled = true; revealed = false; } else $("#showAns").click(); }
    else if (e.key === "ArrowRight") { next(); }
    else if (e.key.toLowerCase() === "r") { random(); }
  });
  const lb = $("#lightbox"), img = $("#lightboxImg"), cap = $("#lightboxCaption");
  const close = () => { lb.hidden = true; img.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="; };
  document.addEventListener("click", e => { const b = e.target.closest("[data-lightbox-src]"); if (!b) return; img.src = b.dataset.lightboxSrc; cap.textContent = b.dataset.lightboxCaption || ""; lb.hidden = false; });
  $("#lightboxClose").addEventListener("click", close); lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) close(); });
  renderChips(); render();
})();
