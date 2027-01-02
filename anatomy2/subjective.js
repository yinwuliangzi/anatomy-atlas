(() => {
  const DATA = window.SYS2_SUBJECTIVE;
  if (!DATA) return;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const items = DATA.items, byId = new Map(items.map(x => [x.id, x]));
  const TYPES = ["名词解释", "简答题", "论述题"];
  const SYSTEMS = ["消化系统", "腹膜", "泌尿生殖", "视器", "前庭蜗器", "感觉器总论"];
  const KEY = "anatomy2-subjective-v1";
  const state = { type: "all", system: "all", only: false, blind: false, query: "" };
  let store = { status: {} };
  try { const raw = localStorage.getItem(KEY); if (raw) store = JSON.parse(raw); } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (_) {} };
  const statusOf = id => store.status?.[id] || "new";
  const secLabel = t => t === "名词解释" ? "名词解释" : (t === "简答题" ? "简答" : "论述");

  function card(q) {
    const st = statusOf(q.id);
    return `<article class="q-card${st === "mastered" ? " is-mastered" : ""}" id="q-${esc(q.id)}" data-id="${esc(q.id)}" data-type="${esc(q.type)}" data-system="${esc(q.system)}" data-status="${esc(st)}">
      <div class="q-head"><span class="q-id">${esc(q.id)}</span><span class="tag">${esc(secLabel(q.type))}</span><span class="tag">${esc(q.system)}</span><span class="q-status">${st === "mastered" ? "已掌握" : st === "learning" ? "再练" : "未练"}</span></div>
      <p class="q-text">${esc(q.q)}</p>
      <details class="q-answer"><summary>展开答案</summary><div class="q-answer-body">${esc(q.a)}</div></details>
      <div class="q-actions"><button type="button" data-mark="learning" data-id="${esc(q.id)}">再练</button><button type="button" data-mark="mastered" data-id="${esc(q.id)}">会了</button><span class="q-related">模型 <a href="index.html#model-${esc(q.model)}">${esc(q.model)}</a> · 来源 ${esc(q.source)}</span></div>
    </article>`;
  }
  function render() {
    $("#qList").innerHTML = items.map(card).join("");
    const tc = {}; items.forEach(x => tc[x.type] = (tc[x.type] || 0) + 1);
    $("#typeChips").innerHTML = `<button class="chip active" data-type="all" type="button">全部 ${items.length}</button>` + TYPES.map(t => `<button class="chip" data-type="${esc(t)}" type="button">${esc(secLabel(t))} ${tc[t] || 0}</button>`).join("");
    const sc = {}; items.forEach(x => sc[x.system] = (sc[x.system] || 0) + 1);
    $("#systemChips").innerHTML = `<button class="chip active" data-system="all" type="button">全部系统</button>` + SYSTEMS.filter(s => sc[s]).map(s => `<button class="chip" data-system="${esc(s)}" type="button">${esc(s)} ${sc[s]}</button>`).join("");
  }
  function matches(x) {
    return (state.type === "all" || x.type === state.type) && (state.system === "all" || x.system === state.system) &&
      (!state.only || statusOf(x.id) !== "mastered") &&
      (!state.query || (x.q + x.a + x.id).toLowerCase().includes(state.query));
  }
  function apply() {
    let n = 0; $$(".q-card").forEach(c => { const ok = matches(byId.get(c.dataset.id)); c.hidden = !ok; if (ok) n++; });
    const m = items.filter(x => statusOf(x.id) === "mastered").length;
    $("#qCount").textContent = `${n} / ${items.length} 题`;
    $("#qMastery").textContent = `已掌握 ${m} / ${items.length}`;
  }
  function bind() {
    $("#typeChips").addEventListener("click", e => { const b = e.target.closest("[data-type]"); if (!b) return; state.type = b.dataset.type; $$("#typeChips [data-type]").forEach(x => x.classList.toggle("active", x === b)); apply(); });
    $("#systemChips").addEventListener("click", e => { const b = e.target.closest("[data-system]"); if (!b) return; state.system = b.dataset.system; $$("#systemChips [data-system]").forEach(x => x.classList.toggle("active", x === b)); apply(); });
    $("#onlyUnmastered").addEventListener("click", e => { state.only = !state.only; e.currentTarget.setAttribute("aria-pressed", String(state.only)); e.currentTarget.classList.toggle("active", state.only); apply(); });
    $("#blindBtn").addEventListener("click", e => {
      state.blind = !state.blind; e.currentTarget.textContent = state.blind ? "退出盲答" : "盲答模式";
      $("#blindBanner").hidden = !state.blind;
      if (state.blind) $$(".q-answer").forEach(d => d.open = false);
    });
    $("#randomQ").addEventListener("click", () => {
      const vis = items.filter(matches); if (!vis.length) return;
      const q = vis[Math.floor(Math.random() * vis.length)]; const el = document.getElementById("q-" + q.id); if (!el) return;
      el.classList.add("is-focus"); setTimeout(() => el.classList.remove("is-focus"), 1800); el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    $("#qList").addEventListener("click", e => {
      const b = e.target.closest("[data-mark]"); if (!b) return;
      store.status = store.status || {}; store.status[b.dataset.id] = b.dataset.mark; save();
      const c = b.closest(".q-card"); const st = statusOf(b.dataset.id);
      c.dataset.status = st; c.classList.toggle("is-mastered", st === "mastered");
      $(".q-status", c).textContent = st === "mastered" ? "已掌握" : st === "learning" ? "再练" : "未练";
      apply();
    });
  }
  render(); bind(); apply();
})();
