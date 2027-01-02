(() => {
  "use strict";
  const MODELS = window.MODELS;
  const CHAPTERS = window.CHAPTERS;
  const QUESTIONS = window.QUESTIONS;
  if (!MODELS || !CHAPTERS || !QUESTIONS) return;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const chById = new Map(CHAPTERS.chapters.map(c => [c.id, c]));
  const state = { chapter: "all", section: "all", timer: null, seconds: 600, running: false };

  function renderModels() {
    $("#modelList").innerHTML = MODELS.models.map(m => {
      const examples = (m.examples || []).map(id => {
        const c = chById.get(Number(id));
        return c ? `<li><a href="#chapter-${c.id}">第${c.id}章　${esc(c.title)}</a></li>` : "";
      }).join("");
      const judge = (m.judge || []).map((x, i) => `<p><b>0${i + 1}</b>${esc(x)}</p>`).join("");
      return `<article class="model-card" id="model-${esc(m.id)}">
        <header class="model-head"><span class="model-id">${esc(m.id)}</span><h3>${esc(m.title)}</h3></header>
        <div class="model-body">
          <figure class="model-figure"><button type="button" data-lightbox-src="${esc(m.image)}" data-lightbox-caption="${esc(m.imageCaption || "")}"><img src="${esc(m.image)}" alt="${esc(m.title)}" loading="lazy"><figcaption>${esc(m.imageCaption || "")}</figcaption></button></figure>
          <div><h4 class="small-head mono">章节例子</h4><ol class="model-examples">${examples}</ol>
            <div class="model-formula"><b>答题公式</b>　${esc(m.formula)}</div>
            <p class="model-query"><b>适用</b>　${esc(m.use)}</p>
            <p class="model-query"><b>易错</b>　${esc(m.contrast)}</p>
          </div>
        </div>
        <div class="model-judge">${judge}<p><b>自问</b>　${esc(m.systemAsk || "")}</p></div>
      </article>`;
    }).join("");
  }

  function renderChapters() {
    $("#chapterList").innerHTML = CHAPTERS.chapters.map(c => {
      const points = (c.keyPoints || []).slice(0, 4).map(x => `<li>${esc(x)}</li>`).join("");
      return `<article class="chapter-card" id="chapter-${c.id}">
        <header class="chapter-head"><span class="chapter-num">CH ${String(c.id).padStart(2, "0")}</span><h3>${esc(c.title)}</h3><span class="chapter-period">${esc(c.period)}</span></header>
        <div class="chapter-body">
          <figure class="chapter-figure"><button type="button" data-lightbox-src="${esc(c.image)}" data-lightbox-caption="第${c.id}章 习题截图"><img src="${esc(c.image)}" alt="第${c.id}章" loading="lazy"><figcaption>第${c.id}章 · 选择 ${c.selectionCount} · 大题 ${c.bigCount}</figcaption></button></figure>
          <div>
            <p class="chapter-thesis">${esc(c.thesis)}</p>
            <ul class="chapter-points">${points}</ul>
            <p class="chapter-trap"><b>易错</b>　${esc(c.traps[0])}</p>
            <p class="chapter-trap"><b>大题</b>　${esc(c.bigQuestion)}</p>
            <a class="chapter-link" href="#gallery" data-chapter-link="${c.id}">看第${c.id}章习题 →</a>
          </div>
        </div>
      </article>`;
    }).join("");
  }

  function renderFilters() {
    const chs = ["all", ...CHAPTERS.chapters.map(c => String(c.id))];
    $("#chapterChips").innerHTML = chs.map(x => `<button class="chip${x === "all" ? " active" : ""}" data-ch="${x}" type="button">${x === "all" ? "全部章节" : "第" + x + "章"}</button>`).join("");
    $("#sectionChips").innerHTML = ["all", "选择", "大题"].map(x => `<button class="chip${x === "all" ? " active" : ""}" data-sec="${x}" type="button">${x === "all" ? "全部题型" : x}</button>`).join("");
  }

  function renderGallery() {
    $("#qGrid").innerHTML = QUESTIONS.items.map((q, i) => `<article class="q-item" id="q-${i}" data-chapter="${q.chapter}" data-section="${q.section}" data-index="${i}">
      <button type="button" data-lightbox-src="${esc(q.src)}" data-lightbox-caption="第${q.chapter}章 · ${esc(q.section)} · ${esc(q.original_name)}"><img src="${esc(q.src)}" alt="第${q.chapter}章 ${esc(q.section)} 第${q.order}张" loading="lazy"></button>
      <div class="q-meta"><span>第${q.chapter}章 · ${esc(q.section)}</span><span>${String(q.order).padStart(2, "0")}</span></div>
    </article>`).join("");
  }

  function matches(q) {
    const sec = q.section.startsWith("选择") ? "选择" : "大题";
    return (state.chapter === "all" || String(q.chapter) === state.chapter) && (state.section === "all" || sec === state.section);
  }

  function updateGallery() {
    let visible = 0;
    $$(".q-item").forEach(el => {
      const q = QUESTIONS.items[Number(el.dataset.index)];
      const ok = matches(q);
      el.hidden = !ok;
      if (ok) visible++;
    });
    $("#qCount").textContent = `${visible} / ${QUESTIONS.items.length} 张`;
  }

  function setChapterFilter(ch) {
    state.chapter = String(ch);
    $$("#chapterChips [data-ch]").forEach(b => b.classList.toggle("active", b.dataset.ch === state.chapter));
    updateGallery();
  }

  function updateTimer() {
    const m = Math.floor(state.seconds / 60).toString().padStart(2, "0");
    const s = (state.seconds % 60).toString().padStart(2, "0");
    $("#timer").textContent = `${m}:${s}`;
  }
  function stopTimer() {
    if (state.timer) clearInterval(state.timer);
    state.timer = null; state.running = false; $("#startTimer").textContent = "开始计时";
  }

  function bind() {
    $("#chapterChips").addEventListener("click", e => {
      const b = e.target.closest("[data-ch]"); if (!b) return;
      setChapterFilter(b.dataset.ch);
    });
    $("#sectionChips").addEventListener("click", e => {
      const b = e.target.closest("[data-sec]"); if (!b) return;
      state.section = b.dataset.sec;
      $$("#sectionChips [data-sec]").forEach(x => x.classList.toggle("active", x === b));
      updateGallery();
    });
    document.addEventListener("click", e => {
      const a = e.target.closest("[data-chapter-link]");
      if (!a) return;
      setChapterFilter(a.dataset.chapterLink);
      setTimeout(() => $("#gallery").scrollIntoView({ behavior: "smooth", block: "start" }), 40);
    });
    $("#randomBig").addEventListener("click", () => {
      const bigs = $$(".q-item").filter(el => {
        const q = QUESTIONS.items[Number(el.dataset.index)];
        return !el.hidden && !q.section.startsWith("选择");
      });
      if (!bigs.length) return;
      const el = bigs[Math.floor(Math.random() * bigs.length)];
      el.classList.add("is-focus");
      setTimeout(() => el.classList.remove("is-focus"), 1800);
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $("#pickChapter").addEventListener("click", () => {
      const c = CHAPTERS.chapters[Math.floor(Math.random() * CHAPTERS.chapters.length)];
      $("#selfTestText").textContent = `第${c.id}章 · ${c.title}：10 分钟内说出时间段、主线、3 个关键词、1 个大题。`;
      const el = document.getElementById("chapter-" + c.id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $("#startTimer").addEventListener("click", () => {
      if (state.running) { stopTimer(); return; }
      state.running = true; $("#startTimer").textContent = "暂停计时";
      state.timer = setInterval(() => {
        state.seconds -= 1;
        if (state.seconds <= 0) { state.seconds = 0; stopTimer(); $("#selfTestText").textContent = "10 分钟到。停，检查时间段、主线、关键词、大题。"; }
        updateTimer();
      }, 1000);
    });
    $("#resetTimer").addEventListener("click", () => { stopTimer(); state.seconds = 600; updateTimer(); });

    const lightbox = $("#lightbox"), img = $("#lightboxImg"), cap = $("#lightboxCaption");
    const close = () => { lightbox.hidden = true; img.src = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="; };
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-lightbox-src]"); if (!b) return;
      img.src = b.dataset.lightboxSrc; cap.textContent = b.dataset.lightboxCaption || ""; lightbox.hidden = false;
    });
    $("#lightboxClose").addEventListener("click", close);
    lightbox.addEventListener("click", e => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !lightbox.hidden) close(); });
  }

  function init() { renderModels(); renderChapters(); renderFilters(); renderGallery(); bind(); updateGallery(); updateTimer(); }
  init();
})();
