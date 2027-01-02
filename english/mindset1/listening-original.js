(() => {
  const D = window.MINDSET1_LISTENING_ORIGINAL; if (!D) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s);
  $("#originalList").innerHTML = D.units.map(u => `<article class="original-card" id="lo-${u.unit}">
    <h2>Unit ${String(u.unit).padStart(2,"0")}　${esc(u.title)}</h2>
    <div class="meta">原书 PDF p.${u.pdfPages.join("–")} · Listening 原题</div>
    <div class="original-pages">${u.pages.map((p,i) => `<button type="button" data-lightbox-src="${esc(p)}" data-lightbox-caption="Unit ${u.unit} · 听力原题页 ${i+1}"><img src="${esc(p)}" alt="Unit ${u.unit} 听力原题页 ${i+1}" loading="lazy"></button>`).join("")}</div>
    <div class="original-links"><a href="${esc(u.transcript)}">听力原文 →</a><a href="#answers">官方答案 →</a><a href="units.html#unit-${u.unit}">单元复盘 →</a></div>
  </article>`).join("");
  $("#answerList").innerHTML = D.answers.map((p,i) => `<button type="button" data-lightbox-src="${esc(p)}" data-lightbox-caption="官方答案 · 原书 PDF p.${168+i}"><img src="${esc(p)}" alt="官方答案页 ${168+i}" loading="lazy"></button>`).join("");
  const lb = $("#lightbox"), img = $("#lightboxImg"), cap = $("#lightboxCaption");
  const close = () => { lb.hidden = true; img.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="; };
  document.addEventListener("click", e => { const b = e.target.closest("[data-lightbox-src]"); if (!b) return; img.src = b.dataset.lightboxSrc; cap.textContent = b.dataset.lightboxCaption || ""; lb.hidden = false; });
  $("#lightboxClose").addEventListener("click", close); lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) close(); });
})();
