(() => {
  const D = window.MINDSET1_LISTENING_TEXT; if (!D) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s);
  $("#originalList").innerHTML = D.units.map(u => `<article class="original-card text-original" id="lo-${u.unit}">
    <h3>Unit ${String(u.unit).padStart(2,"0")}　${esc(u.title)}</h3>
    <div class="meta">原书 PDF p.${u.pageTexts.map(p=>p.pdfPage).join(", ")} · 文字版（不是图片）</div>
    ${u.pageTexts.map((p,i) => `<div class="text-page-block"><div class="tcaption">原题页 ${i+1} · PDF p.${p.pdfPage}</div><div class="text-page">${esc(p.text)}</div></div>`).join("")}
    <details class="section-answer"><summary>看本单元官方答案（文字版）</summary><div class="text-answer-block">${u.answers.map(a => `<div class="tcaption">官方答案 · PDF p.${a.pdfPage}</div><div class="text-answer">${esc(a.text)}</div>`).join("")}</div></details>
    <div class="original-links"><a href="${esc(u.transcript || 'transcripts.html#t-'+u.unit)}">听力原文 →</a><a href="listening-quiz.html">刷题模式 →</a><a href="units.html#unit-${u.unit}">单元复盘 →</a></div>
  </article>`).join("");
  $("#answerList").innerHTML = D.answerPages.map((a,i) => `<div class="text-page-block"><div class="tcaption">官方答案页 · PDF p.${a.pdfPage}</div><div class="text-answer">${esc(a.text)}</div></div>`).join("");
})();
