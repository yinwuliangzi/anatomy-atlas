(() => {
  const DATA = window.SYS2_MCQ;
  if (!DATA) return;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const items = DATA.items;
  function render() {
    $("#quizList").innerHTML = items.map(q => `<article class="quiz-card" id="mcq-${q.num}" data-num="${q.num}">
      <div class="quiz-head"><span class="quiz-num">Q${String(q.num).padStart(2, "0")}</span><span class="tag">感觉器 · 单选</span></div>
      <p class="quiz-q">${esc(q.q)}</p>
      <div class="options">${Object.entries(q.options).map(([k,v]) => `<button class="option" type="button" data-option="${k}" data-answer="${q.answer}"><b>${k}</b><span>${esc(v)}</span></button>`).join("")}</div>
      <div class="quiz-feedback" hidden></div>
    </article>`).join("");
    update();
  }
  function update() {
    const answered = $$(".quiz-card").filter(c => c.dataset.answered === "1").length;
    const correct = $$(".quiz-card").filter(c => c.dataset.result === "correct").length;
    $("#answered").textContent = answered; $("#correct").textContent = correct;
  }
  function bind() {
    $("#quizList").addEventListener("click", e => {
      const btn = e.target.closest(".option"); if (!btn) return;
      const card = btn.closest(".quiz-card"); if (card.dataset.answered === "1") return;
      const ans = btn.dataset.answer, chosen = btn.dataset.option;
      card.dataset.answered = "1";
      card.dataset.result = chosen === ans ? "correct" : "wrong";
      $$(".option", card).forEach(o => { o.disabled = true; if (o.dataset.option === ans) o.classList.add("correct"); if (o.dataset.option === chosen && chosen !== ans) o.classList.add("wrong"); });
      const fb = $(".quiz-feedback", card); fb.hidden = false;
      fb.textContent = chosen === ans ? `正确。答案：${ans}` : `你选了 ${chosen}；正确答案：${ans}`;
      update();
    });
    $("#resetQuiz").addEventListener("click", () => { render(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  }
  render(); bind();
})();
