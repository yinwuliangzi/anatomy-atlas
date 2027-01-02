(() => {
  const M = window.SYS2_MODELS, MOD = window.SYS2_MODULES, SUB = window.SYS2_SUBJECTIVE;
  if (!M || !MOD) return;
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const byId = new Map((SUB?.items || []).map(x => [x.id, x]));
  $("#modelList").innerHTML = M.models.map(m => {
    const examples = (m.examples || []).map(id => { const q = byId.get(id); return q ? `<li><a href="subjective.html#q-${esc(id)}">${esc(id)}　${esc(q.q)}</a></li>` : ""; }).join("");
    const judge = (m.judge || []).map((x, i) => `<p><b>0${i + 1}</b>${esc(x)}</p>`).join("");
    return `<article class="model-card" id="model-${esc(m.id)}">
      <header class="model-head"><span class="model-id">${esc(m.id)}</span><h3>${esc(m.title)}</h3></header>
      <div class="model-body">
        <figure class="model-figure"><button type="button" data-lightbox-src="${esc(m.image)}" data-lightbox-caption="${esc(m.imageCaption || "")}"><img src="${esc(m.image)}" alt="${esc(m.title)}" loading="lazy"><figcaption>${esc(m.imageCaption || "")}</figcaption></button></figure>
        <div><h4 class="small-head mono">主观题例子</h4><ol class="model-examples">${examples}</ol>
          <div class="model-formula"><b>答题公式</b>　${esc(m.formula)}</div>
          <p class="model-query"><b>适用</b>　${esc(m.use)}</p>
          <p class="model-query"><b>易错</b>　${esc(m.contrast)}</p>
        </div>
      </div>
      <div class="model-judge">${judge}<p><b>自问</b>　${esc(m.systemAsk || "")}</p></div>
    </article>`;
  }).join("");
  $("#moduleList").innerHTML = MOD.modules.map(x => `<article class="module-card">
    <span class="mono">${esc(x.id)}</span><h3>${esc(x.name)}</h3><p>${esc(x.summary)}</p>
    <ul class="module-points">${(x.points || []).map(p => `<li>${esc(p)}</li>`).join("")}</ul>
    <p class="module-trap"><b>易错</b>　${esc((x.traps || []).join("；"))}</p>
  </article>`).join("");

  const lb = $("#lightbox"), img = $("#lightboxImg"), cap = $("#lightboxCaption");
  const close = () => { lb.hidden = true; img.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="; };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-lightbox-src]"); if (!b) return;
    img.src = b.dataset.lightboxSrc; cap.textContent = b.dataset.lightboxCaption || ""; lb.hidden = false;
  });
  $("#lightboxClose").addEventListener("click", close);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) close(); });
})();
