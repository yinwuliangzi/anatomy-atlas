(() => {
  const M = window.MINDSET1_MODELS, U = window.MINDSET1_UNITS;
  if (!M || !U) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const $ = s => document.querySelector(s);
  $("#modelList").innerHTML = M.models.map(m => `<article class="model-card" id="model-${esc(m.id)}">
    <header class="model-head"><span class="model-id">${esc(m.id)}</span><h3>${esc(m.title)}</h3></header>
    <div class="model-body"><figure class="model-figure"><button type="button" data-lightbox-src="${esc(m.image)}" data-lightbox-caption="${esc(m.imageCaption || "")}"><img src="${esc(m.image)}" alt="${esc(m.title)}" loading="lazy"><figcaption>${esc(m.imageCaption || "")}</figcaption></button></figure>
      <div><h4 class="small-head mono">真实例子</h4><ul class="model-examples">${(m.examples || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      <div class="model-formula"><b>模型公式</b>　${esc(m.formula)}</div><p class="model-query"><b>适用</b>　${esc(m.use)}</p><p class="model-query"><b>易错</b>　${esc(m.contrast)}</p></div></div>
    <div class="model-judge">${(m.judge || []).map((x, i) => `<p><b>0${i + 1}</b>${esc(x)}</p>`).join("")}<p><b>自问</b>　${esc(m.systemAsk || "")}</p></div>
  </article>`).join("");
  $("#unitList").innerHTML = U.units.map(u => `<article class="unit-card">
    <div class="unit-top"><span class="unit-num">U${String(u.unit).padStart(2, "0")}</span><h3>${esc(u.title)}</h3><span class="unit-zh">${esc(u.zh)}</span></div>
    <ul class="unit-reading-list"><li><b>Reading：</b>${esc(u.readingTopic)}</li><li><b>Listening：</b>${esc(u.listeningSkills.join(" / "))}</li></ul>
    <p class="unit-skill">题型与技能：${esc([...u.readingSkills, ...u.listeningSkills].join(" · "))}</p>
    <p class="unit-vocab">${esc([...u.readingVocab.slice(0,4), ...u.listeningVocab.slice(0,4)].join(" · "))}</p>
    <div class="unit-links"><a href="units.html#unit-${u.unit}">单元复盘 →</a><a href="transcripts.html#t-${u.unit}">听力原文 →</a><span>教材 p.${esc(u.bookReadingPage)} / p.${esc(u.bookListeningPage)}</span></div>
  </article>`).join("");
  const lb = $("#lightbox"), img = $("#lightboxImg"), cap = $("#lightboxCaption");
  const close = () => { lb.hidden = true; img.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="; };
  document.addEventListener("click", e => { const b = e.target.closest("[data-lightbox-src]"); if (!b) return; img.src = b.dataset.lightboxSrc; cap.textContent = b.dataset.lightboxCaption || ""; lb.hidden = false; });
  $("#lightboxClose").addEventListener("click", close); lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) close(); });
})();
