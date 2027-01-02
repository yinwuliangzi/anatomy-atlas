(() => {
  const D = window.MINDSET1_TRANSCRIPTS; if (!D) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const list = document.querySelector("#transcriptList"), input = document.querySelector("#tSearch"), count = document.querySelector("#tCount");
  function render() {
    const q = (input.value || "").trim().toLowerCase();
    let n = 0;
    list.innerHTML = D.units.map(u => {
      const hit = !q || (u.title + " " + u.text).toLowerCase().includes(q);
      if (hit) n++;
      return `<article class="transcript-card${hit ? "" : " hide"}" id="t-${u.unit}" data-unit="${u.unit}">
        <h2>Unit ${String(u.unit).padStart(2,"0")}　${esc(u.title)}</h2>
        <div class="meta">Mindset for IELTS Level 1 · Listening scripts · <a href="units.html#unit-${u.unit}">单元复盘 →</a></div>
        <button class="openbtn" type="button" data-toggle>收起原文</button>
        <div class="transcript-text">${esc(u.text)}</div>
      </article>`;
    }).join("");
    count.textContent = `${n} / ${D.units.length} 个单元`;
    document.querySelectorAll(".transcript-card").forEach(c => { if (q && !c.classList.contains("hide")) c.classList.remove("closed"); });
  }
  input.addEventListener("input", render);
  list.addEventListener("click", e => {
    if (e.target.closest("[data-toggle]")) {
      const c = e.target.closest(".transcript-card"); const closed = c.classList.toggle("closed");
      e.target.textContent = closed ? "展开原文" : "收起原文";
    }
  });
  document.querySelector("#expandAll").addEventListener("click", () => { document.querySelectorAll(".transcript-card").forEach(c => { c.classList.remove("closed"); c.querySelector("[data-toggle]").textContent = "收起原文"; }); });
  document.querySelector("#collapseAll").addEventListener("click", () => { document.querySelectorAll(".transcript-card").forEach(c => { c.classList.add("closed"); c.querySelector("[data-toggle]").textContent = "展开原文"; }); });
  render();
})();
