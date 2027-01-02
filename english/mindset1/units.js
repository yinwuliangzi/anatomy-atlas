(() => {
  const U = window.MINDSET1_UNITS; if (!U) return;
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  document.querySelector("#unitDetail").innerHTML = U.units.map(u => `<article class="detail-unit" id="unit-${u.unit}">
    <h2>Unit ${String(u.unit).padStart(2,"0")}　${esc(u.title)} <span style="font-size:14px;color:var(--muted)">${esc(u.zh)}</span></h2>
    <p class="lead-small">教材页：Reading p.${esc(u.bookReadingPage)} · Listening p.${esc(u.bookListeningPage)} · <a href="transcripts.html#t-${u.unit}">听力原文 →</a></p>
    <div class="detail-grid">
      <section class="detail-box"><h3>READING · ${esc(u.readingTopic)}</h3><p>${esc(u.readingSummary)}</p>
        <ul>${u.readingSkills.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <p class="vocab"><b>词汇</b>　${esc(u.readingVocab.join(" · "))}</p></section>
      <section class="detail-box"><h3>LISTENING</h3><p>${esc(u.listeningSummary)}</p>
        <ul>${u.listeningSkills.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <p class="vocab"><b>词汇</b>　${esc(u.listeningVocab.join(" · "))}</p></section>
    </div>
  </article>`).join("");
})();
