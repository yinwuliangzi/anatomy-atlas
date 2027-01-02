(() => {
  const M = window.C21_MODELS, raw = window.C21_SECTIONS;
  if (!M || !raw) return;
  // 老师说的“所有填空”是 Reading；剑21 的按范围页只保留阅读。
  const S = { ...raw, sections: raw.sections.filter(x => x.skill === "Reading") };
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  $("#modelList").innerHTML = M.models.map(m => `<article class="section-card" id="model-${m.id}">
    <div class="section-top"><span class="mono" style="color:var(--red)">${esc(m.id)}</span><h3>${esc(m.title)}</h3></div>
    <ul class="model-examples">${(m.examples || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <p class="model-formula"><b>公式</b>　${esc(m.formula)}</p>
    <p class="model-text"><b>适用</b>　${esc(m.use)}</p>
    <p class="model-text"><b>易错</b>　${esc(m.contrast)}</p>
    <div class="model-judge">${(m.judge || []).map((x,i) => `<p><b>0${i+1}</b>　${esc(x)}</p>`).join("")}<p><b>自问</b>　${esc(m.systemAsk)}</p></div>
  </article>`).join("");
  function answerTable(ans) {
    return `<table class="answer-table">${ans.map(([n,a]) => `<tr><td>${esc(n)}</td><td>${esc(a)}</td></tr>`).join("")}</table>`;
  }
  function render() {
    const f = $(".filter-bar .chip.active")?.dataset.filter || "all";
    const list = S.sections.filter(x => f === "all" ? true : (f === "tf" ? x.id === "T1-RP1" : x.skill === f));
    $("#sectionList").innerHTML = list.map(x => `<article class="section-card" id="${esc(x.id)}" data-kind="${esc(x.skill)}" data-tf="${x.id === "T1-RP1" ? "1" : "0"}">
      <div class="section-top"><span class="mono" style="color:var(--red)">Test ${x.test} · ${esc(x.skill)} ${esc(x.part)}</span><h3>${esc(x.title)}</h3></div>
      <div class="section-meta"><span>${esc(x.qrange)}</span><span>${esc(x.kind)}</span><span>原书 PDF p.${esc(x.pdfPages.join(","))}</span></div>
      <div class="section-pages">${x.pages.map((p,i) => `<button type="button" data-lightbox-src="${esc(p)}" data-lightbox-caption="${esc(x.title)} · 原题页"><img src="${esc(p)}" alt="${esc(x.title)} 原题页 ${i+1}" loading="lazy"></button>`).join("")}</div>
      <details class="section-answer"><summary>显示答案（${x.answers.length} 题）</summary>${answerTable(x.answers)}</details>
    </article>`).join("");
    $("#sCount").textContent = `${list.length} / ${S.sections.length} 题块`;
  }
  function answerIndex() {
    const byTest = {};
    S.sections.forEach(x => (byTest[x.test] = byTest[x.test] || []).push(x));
    $("#answerIndex").innerHTML = Object.keys(byTest).sort().map(t => `<article class="section-card"><div class="section-top"><span class="mono" style="color:var(--red)">TEST ${t}</span><h3>Test ${t} 答案导航</h3></div><p class="model-text">${byTest[t].map(x => `<a href="#${esc(x.id)}">${esc(x.title)}</a>`).join("　·　")}</p></article>`).join("");
  }
  render(); answerIndex();
  document.querySelector(".filter-bar").addEventListener("click", e => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    $$(".filter-bar [data-filter]").forEach(x => x.classList.toggle("active", x === b));
    render();
  });
  const lb = $("#lightbox"), img = $("#lightboxImg"), cap = $("#lightboxCaption");
  const close = () => { lb.hidden = true; img.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="; };
  document.addEventListener("click", e => { const b = e.target.closest("[data-lightbox-src]"); if (!b) return; img.src = b.dataset.lightboxSrc; cap.textContent = b.dataset.lightboxCaption || ""; lb.hidden = false; });
  $("#lightboxClose").addEventListener("click", close); lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) close(); });
})();
