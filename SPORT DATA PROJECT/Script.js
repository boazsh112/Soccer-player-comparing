// Script.js
console.log("✅ Script.js נטען ומחובר ל-HTML");

document.addEventListener("DOMContentLoaded", function () {
  console.log("✅ DOM נטען, Script.js רץ");

  // ===== CSS inject (לניווט/וריאבלים בלבד — בלי metric-cats!) =====
  const css = `
  :root{
    --nav-h:56px;
    --bg:#ffffff;
    --fg:#111111;
    --muted:#6b7280;
    --border:#e5e7eb;
    --accent:#2563eb;
    --chip:#f3f4f6;
  }
  [data-theme="dark"]{
    --bg:#0f1115;
    --fg:#e5e7eb;
    --muted:#9aa2b1;
    --border:#202532;
    --accent:#60a5fa;
    --chip:#1a1f2b;
  }
  .app-nav{
    position: sticky;
    top: 0;
    inset-inline: 0;
    height: var(--nav-h);
    background: color-mix(in srgb, var(--bg) 92%, transparent);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--border);
    z-index: 1000;
  }
  .app-nav.shadow { box-shadow: 0 4px 14px rgba(0,0,0,.08); }
  .app-nav .nav-inner{
    max-width: 1200px;
    margin: 0 auto;
    height: 100%;
    padding: 0 16px;
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 12px;
  }
  .brand{ display:flex; align-items:center; gap:10px; font-weight:700; color:var(--fg); }
  .brand .logo{font-size:20px;}
  .nav-links{
    display:flex; gap:14px; list-style:none; margin:0; padding:0;
    justify-self:center;
  }
  .nav-links a{
    display:inline-flex; align-items:center; gap:8px;
    padding:8px 10px; border-radius:10px; text-decoration:none;
    color:var(--fg); font-weight:600; font-size:14px;
    transition: background .2s ease, color .2s ease;
  }
  .nav-links a:hover{ background:var(--chip); }
  .nav-links a.active{ background:color-mix(in srgb, var(--accent) 12%, transparent); color:var(--accent); }

  .nav-actions{ display:flex; gap:8px; justify-self:end; align-items:center; }
  .icon-btn{
    border:1px solid var(--border); background:var(--bg); color:var(--fg);
    border-radius:10px; padding:8px 10px; cursor:pointer; font-size:14px;
  }
  .icon-btn:hover{ background:var(--chip); }

  .hamburger{
    display:none; border:1px solid var(--border); background:var(--bg); color:var(--fg);
    border-radius:10px; padding:8px 10px; cursor:pointer; font-size:16px;
  }
  @media (max-width: 900px){
    .hamburger{ display:inline-flex; }
    .nav-links{
      position: fixed;
      top: var(--nav-h);
      inset-inline-end: 0;
      width: min(320px, 85vw);
      height: calc(100vh - var(--nav-h));
      padding: 14px;
      flex-direction: column;
      align-items: stretch;
      background: var(--bg);
      border-inline-start: 1px solid var(--border);
      transform: translateX(100%);
      transition: transform .25s ease;
    }
    .app-nav.open .nav-links{ transform: translateX(0); }
  }

  html { scroll-behavior: smooth; }
  h1, h2 { scroll-margin-top: calc(var(--nav-h) + 12px); }

  .chips-row{ display:flex; flex-wrap:wrap; gap:6px; margin:6px 0 8px; }
  .chip{
    background:var(--chip); border:1px solid var(--border); color:var(--fg);
    border-radius:999px; font-size:12px; padding:5px 8px; display:inline-flex; gap:6px; align-items:center;
  }
  `;

  const style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  // ===== NAV inject =====
  const nav = document.createElement("nav");
  nav.className = "app-nav";
  nav.setAttribute("dir", "rtl");
  nav.innerHTML = `
    <div class="nav-inner">
      <button class="hamburger" aria-label="פתח תפריט">☰</button>
      <div class="brand" aria-label="סטטיסטיקת שחקנים">
      <span>סטטיסטיקת שחקנים </span>
      </div>
      <ul class="nav-links">
        <li><a href="#players-title" data-target="players-title">שחקנים</a></li>
        <li><a href="#metrics-title" data-target="metrics-title">מדדים</a></li>
        <li><a href="#chart-title" data-target="chart-title">גרף</a></li>
      </ul>
    </div>
  `;
  document.body.prepend(nav);

  // קבע ברירת מחדל: מצב בהיר בלבד (מנקה שאריות theme ישנות)
  (function lockLightTheme(){
    const root = document.documentElement;
    root.removeAttribute("data-theme");
    try { localStorage.removeItem("sdr-theme"); } catch(_) {}
  })();

  // Shadow on scroll
  const onScroll = () => {
    if (window.scrollY > 4) nav.classList.add("shadow");
    else nav.classList.remove("shadow");
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Smooth scroll + active link highlight
  const links = Array.from(nav.querySelectorAll(".nav-links a"));
  const targets = links.map(a => document.getElementById(a.dataset.target)).filter(Boolean);
  links.forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
  const setActive = (id) => links.forEach(a => a.classList.toggle("active", a.dataset.target === id));
  if ("IntersectionObserver" in window && targets.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: "-40% 0px -50% 0px", threshold: 0.01 });
    targets.forEach(t => io.observe(t));
  }

  // Hamburger (mobile)
  const burger = nav.querySelector(".hamburger");
  burger.addEventListener("click", () => nav.classList.toggle("open"));
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) nav.classList.remove("open"); });

  /* =========================
   * קטגוריות – כותרות באנגלית
   * ========================= */
const CAT_META = {
  attack:      { title: "Attack",           icon: "" },
  shooting:    { title: "Shooting",         icon: "" },
  passing:     { title: "Passing & Creation", icon: "" },
  defense:     { title: "Defense",          icon: "" },
  possession:  { title: "Possession & Movement", icon: "" },
  time:        { title: "General & Playing Time", icon: "" },
  discipline:  { title: "Cards & Discipline", icon: "" },
  goalkeeping: { title: "Goalkeeping",      icon: "" },
  other:       { title: "Other",            icon: "" }
};


  /* =========================
   * סטים – RAW & PRETTY
   * ========================= */
  const RAW_ATTACK = new Set(["Gls","Ast","G+A","G-PK","PK","PKatt","xG","npxG","xAG","npxG+xAG","G+A-PK","xG+xAG"]);
  const RAW_SHOOT  = new Set(["Sh","SoT","SoT%","Sh/90","SoT/90","G/Sh","G/SoT","Dist","FK","xG_stats_shooting","npxG_stats_shooting","PK_stats_shooting","PKatt_stats_shooting","npxG/Sh","G-xG","np:G-xG","Gls_stats_shooting","90s_stats_shooting","Age_stats_shooting","Born_stats_shooting","Rk_stats_shooting"]);
  const RAW_PASS   = new Set(["PrgP","PrgC","PrgR","Cmp","Att","Cmp%","TotDist","PrgDist","xA","A-xAG","xAG_stats_passing","Ast_stats_passing","PPA","KP","CrsPA","PrgP_stats_passing","TB","Sw","Crs","TI","CK","In","Out","Str","Live","Dead","Cmp_stats_passing_types","Att_stats_passing_types","Rk_stats_passing","Rk_stats_passing_types"]);
  const RAW_DEF    = new Set(["Tkl","TklW","Def 3rd","Mid 3rd","Att 3rd","Tkl%","Lost","Blocks","Sh_stats_defense","Pass","Int","Tkl+Int","Clr","Err","Rk_stats_defense"]);
  const RAW_POSSE  = new Set(["Touches","Def Pen","Def 3rd_stats_possession","Mid 3rd_stats_possession","Att 3rd_stats_possession","Att Pen","Live_stats_possession","Att_stats_possession","Succ","Succ%","Tkld","Tkld%","Carries","TotDist_stats_possession","PrgDist_stats_possession","PrgC_stats_possession","1/3_stats_possession","CPA","Mis","Dis","Rec","PrgR_stats_possession","Rk_stats_possession"]);
  const RAW_TIME   = new Set(["MP","Starts","Min","90s","Age","Born","Rk","Rk_stats_playing_time","MP_stats_playing_time","Min_stats_playינג_time","Mn/MP","Min%","90s_stats_playing_time","Starts_stats_playing_time","Mn/Start","Compl","Subs","Mn/Sub","unSub","PPM","onG","onGA","+/-","+/-90","On-Off","onxG","onxGA","xG+/-","xG+/-90"]);
  const RAW_DISC   = new Set(["CrdY","CrdR","2CrdY","Fls","Fld_stats_misc","Off_stats_misc","PKwon","PKcon","OG","Recov","Won","Lost_stats_misc","Won%","Rk_stats_misc"]);
  const RAW_GK     = new Set(["GA","GA90","SoTA","Saves","Save%","W","D","L","CS","CS%","PKA","PKsv","PKm","PSxG","PSxG/SoT","PSxG+/-","/90","Cmp_stats_keeper_adv","Att_stats_keeper_adv","Cmp%_stats_keeper_adv","Att (GK)","Thr","Launch%","AvgLen","Opp","Stp","Stp%","#OPA","#OPA/90","AvgDist","Rk_stats_keeper","Rk_stats_keeper_adv"]);

  const PRETTY_ATTACK = new Set([
    "Goals Scored","Assists","Goals plus Assists","Goals (Excluding Penalties)",
    "Penalty Goals","Penalty Attempts","Expected Goals (xG)","Non-Penalty Expected Goals (npxG)",
    "Expected Assists (xAG)","Non-Penalty xG + xAG","Goals+Assists Excluding Penalties","Expected Goals + Expected Assists"
  ]);
  const PRETTY_SHOOT = new Set([
    "Shots","Shots on Target","Shots on Target %","Shots per 90","Shots on Target per 90",
    "Goals per Shot","Goals per Shot on Target","Average Shot Distance","Free-Kick Shots",
    "Expected Goals (Shooting Table)","Non-Penalty xG (Shooting Table)","Penalty Goals (Shooting Table)","Penalty Attempts (Shooting Table)",
    "Non-Penalty xG per Shot","Goals minus xG","Non-Penalty Goals minus Non-Penalty xG"
  ]);
  const PRETTY_PASS = new Set([
    "Progressive Passes","Progressive Carries","Progressive Runs/Receptions",
    "Passes Completed","Passes Attempted","Pass Completion %","Total Pass Distance","Progressive Pass Distance",
    "Expected Assists (xA)","Assists minus xAG","Expected Assists (Passing Table)","Assists (Passing Table)",
    "Passes into Penalty Area","Key Passes","Crosses into Penalty Area","Progressive Passes (Passing Table)",
    "Through Balls","Switches","Crosses","Throw-Ins","Corner Kicks","Inswinging Corners","Outswinging Corners","Straight Corners"
  ]);
  const PRETTY_DEF = new Set([
    "Tackles","Tackles Won","Tackles in Defensive Third","Tackles in Middle Third","Tackles in Attacking Third",
    "Tackles vs Dribbles Won %","Times Dribbled Past","Blocks (Defensive Table)","Shots Blocked (Defensive Table)",
    "Passes Blocked","Interceptions","Tackles plus Interceptions","Clearances","Errors Leading to Shots/Goals"
  ]);
  const PRETTY_POSSE = new Set([
    "Touches","Touches in Defensive Penalty Area","Touches in Defensive Third","Touches in Middle Third","Touches in Attacking Third","Touches in Attacking Penalty Area",
    "Live-Ball Touches (Possession)","Take-Ons Attempted","Successful Take-Ons","Successful Take-Ons %","Times Tackled while Dribbling","Tackled while Dribbling %",
    "Carries","Carry Distance (Total)","Carry Distance (Progressive)","Progressive Carries (Possession Table)","Carries into Final Third (1/3)","Carries into Penalty Area",
    "Miscontrols","Dispossessed","Passes Received","Progressive Receptions"
  ]);
  const PRETTY_TIME = new Set([
    "Matches Played","Games Started","Minutes Played","Full 90s Played","Age","Year of Birth",
    "Minutes per Match","Minutes Played %","Minutes per Start","Times Completed Full Match",
    "Substitute Appearances","Minutes per Sub Appearance","Times Unused Sub","Points per Match",
    "Goals For while On Pitch","Goals Against while On Pitch","Plus/Minus (Goals)","Plus/Minus per 90","On-Off Difference",
    "Expected Goals For while On Pitch","Expected Goals Against while On Pitch","xG Plus/Minus","xG Plus/Minus per 90"
  ]);
  const PRETTY_DISC = new Set([
    "Yellow Cards","Red Cards","Second Yellow Cards","Fouls Committed","Fouls Drawn (Misc Table)",
    "Offsides (Misc Table)","Penalties Won","Penalties Conceded","Own Goals","Ball Recoveries",
    "Duels Won","Duels Lost (Misc Table)","Duels Won %"
  ]);
  const PRETTY_GK = new Set([
    "Goals Against","Goals Against per 90","Shots on Target Against","Saves","Save Percentage","Wins","Draws","Losses",
    "Clean Sheets","Clean Sheet %","Penalty Attempts Faced (GK)","Penalties Faced","Penalty Saves","Penalties Missed by Opponents",
    "Post-Shot Expected Goals (PSxG)","PSxG per Shot on Target","PSxG Minus Goals Allowed","Per 90 (Advanced GK)",
    "Passes Completed (GK Adv)","Passes Attempted (GK Adv)","Pass Completion % (GK Adv)","Goal Kicks Attempted","Throws",
    "Long Distribution %","Average Length (Distribution)","Opposition Crosses Faced (Claimable)","Crosses Stopped","Crosses Stopped %",
    "Defensive Actions Outside Pen Area","Defensive Actions Outside PA per 90","Average Distance of Defensive Actions"
  ]);

  function classifyMetric(displayName, rawKey){
    const key = (rawKey || "").trim();
    const name = (displayName || "").trim();

    if (RAW_ATTACK.has(key)) return "attack";
    if (RAW_SHOOT.has(key))  return "shooting";
    if (RAW_PASS.has(key))   return "passing";
    if (RAW_DEF.has(key))    return "defense";
    if (RAW_POSSE.has(key))  return "possession";
    if (RAW_TIME.has(key))   return "time";
    if (RAW_DISC.has(key))   return "discipline";
    if (RAW_GK.has(key))     return "goalkeeping";

    if (PRETTY_ATTACK.has(name)) return "attack";
    if (PRETTY_SHOOT.has(name))  return "shooting";
    if (PRETTY_PASS.has(name))   return "passing";
    if (PRETTY_DEF.has(name))    return "defense";
    if (PRETTY_POSSE.has(name))  return "possession";
    if (PRETTY_TIME.has(name))   return "time";
    if (PRETTY_DISC.has(name))   return "discipline";
    if (PRETTY_GK.has(name))     return "goalkeeping";

    if (/pass|PrgP|PrgC|PrgR|Cmp|^Att$|xA|PPA|Crs|PrgDist|TotDist/i.test(key+name)) return "passing";
    if (/Tkl|Int|Clr|Err|Blocks|Def 3rd|Mid 3rd|Att 3rd|defen/i.test(key+name)) return "defense";
    if (/Sh(\/|$)|SoT|%SoT|stats_shoot/i.test(key+name)) return "shooting";
    if (/Touches|Carries|CPA|Mis|Dis|Rec|Tkld|Succ|PrgR|possession/i.test(key+name)) return "possession";
    if (/^(MP|Starts|Min|90s|Age|Born|Rk)(_|$)/.test(key)) return "time";
    if (/(CrdY|CrdR|2CrdY|Fls|Off|PKwon|PKcon|Won%)/i.test(key+name)) return "discipline";
    if (/(keeper|GA90|SoTA|Saves|Save%|CS%|PKA|PKsv|PSxG|#OPA|AvgLen|Stp)/i.test(key+name)) return "goalkeeping";

    return "other";
  }

  function buildCategoryCards(metricsBox){
    const labels = Array.from(metricsBox.querySelectorAll("label.metric-item"));
    metricsBox.classList.add("metric-cats");
    metricsBox.innerHTML = "";

    const order = ["attack","shooting","passing","defense","possession","time","discipline","goalkeeping","other"];
    const buckets = {};

    // כל הקטגוריות סגורות כברירת מחדל
    order.forEach((key) => {
      const card = document.createElement("div");
      card.className = "metric-cat";
      card.classList.add("collapsed");
      const h = document.createElement("h3");
      h.textContent = `${CAT_META[key].icon} ${CAT_META[key].title}`;
      h.addEventListener("click", () => card.classList.toggle("collapsed"));
      const grid = document.createElement("div");
      grid.className = "grid";
      card.appendChild(h);
      card.appendChild(grid);
      metricsBox.appendChild(card);
      buckets[key] = grid;
    });

    labels.forEach(lbl => {
      const key = lbl.querySelector('input[type="checkbox"]')?.value || "";
      const name = (lbl.querySelector("span")?.textContent || lbl.textContent || "").trim();
      const cat = classifyMetric(name, key);
      (buckets[cat] || buckets.other).appendChild(lbl);
    });
  }

  (function waitForMetrics(){
    const metricsBox = document.getElementById("metricsBox");
    if (!metricsBox) return;
    if (metricsBox.querySelector("label.metric-item")) {
      buildCategoryCards(metricsBox);
      return;
    }
    const mo = new MutationObserver(() => {
      if (metricsBox.querySelector("label.metric-item")) {
        mo.disconnect();
        buildCategoryCards(metricsBox);
      }
    });
    mo.observe(metricsBox, { childList: true, subtree: true });
  })();

  /* =========================
   * הקטנת גרף הרדאר (בלי לשנות HTML)
   * ========================= */
  (function sizeRadar(){
    const c = document.getElementById("radarCanvas");
    if (!c) return;
    c.setAttribute("height", "320");
    c.style.width = "min(100%, 520px)";
    c.style.maxWidth = "700px";
    c.style.marginInline = "auto";
  })();

  /* ===========================================================
   * ===== Filters (POSITION / LEAGUE / SQUAD / NATION) =====
   * =========================================================== */
  const API_BASE = "http://127.0.0.1:5000";

  const positionSelect = document.getElementById("positionFilter");
  const leagueSelect   = document.getElementById("leagueFilter");
  const squadSelect    = document.getElementById("squadFilter");
  const nationSelect   = document.getElementById("nationFilter");

  const playerSelect1  = document.getElementById("player1");
  const playerSelect2  = document.getElementById("player2");

  function populateSelect(sel, items, placeholder){
    if (!sel) return;
    const opts = items.map(v => `<option value="${v}">${v}</option>`).join("");
    sel.innerHTML = `<option value="">${placeholder}</option>` + opts;
  }

  // תצוגת עמדות כ-"FW, DF"
  function formatPositionLabel(v){
    if (!v) return v;
    const parts = String(v).match(/.{1,2}/g) || [v];
    return parts.join(", ");
  }
  function populateSelectFancy(sel, items, placeholder, labelFormatter){
    if (!sel) return;
    const fmt = typeof labelFormatter === "function" ? labelFormatter : (x)=>x;
    const opts = items.map(v => `<option value="${v}">${fmt(v)}</option>`).join("");
    sel.innerHTML = `<option value="">${placeholder}</option>` + opts;
  }

  async function loadFacetsAll(){
    try {
      const res = await fetch(`${API_BASE}/facets`);
      const data = await res.json();
      const positions = Array.isArray(data.positions) ? data.positions : [];
      const leagues   = Array.isArray(data.leagues)   ? data.leagues   : [];
      const squads    = Array.isArray(data.squads)    ? data.squads    : [];
      const nations   = Array.isArray(data.nations)   ? data.nations   : [];

      // Fancy רק לעמדות
      if (positionSelect) populateSelectFancy(positionSelect, positions, "הצג הכל", formatPositionLabel);
      if (leagueSelect)   populateSelect(leagueSelect,   leagues,   "הצג הכל");
      if (squadSelect)    populateSelect(squadSelect,    squads,    "הצג הכל");
      if (nationSelect)   populateSelect(nationSelect,   nations,   "הצג הכל");
    } catch (e) {
      console.warn("Failed to load facets:", e);
    }
  }

  function getAllFilters(){
    return {
      position: positionSelect ? (positionSelect.value || "").trim() : "",
      league:   leagueSelect   ? (leagueSelect.value   || "").trim() : "",
      squad:    squadSelect    ? (squadSelect.value    || "").trim() : "",
      nation:   nationSelect   ? (nationSelect.value   || "").trim() : ""
    };
  }

  // טעינת Nations לפי המסננים הנוכחיים (Position/League/Squad)
  async function loadNationsByFilters(){
    if (!nationSelect) return;
    const position = positionSelect ? (positionSelect.value || "").trim() : "";
    const league   = leagueSelect   ? (leagueSelect.value   || "").trim() : "";
    const squad    = squadSelect    ? (squadSelect.value    || "").trim() : "";

    const qs = new URLSearchParams();
    if (position) qs.set("position", position);
    if (league)   qs.set("league",   league);
    if (squad)    qs.set("squad",    squad);

    try {
      const url = qs.toString()
        ? `${API_BASE}/nations_filtered?${qs.toString()}`
        : `${API_BASE}/facets`;

      const res = await fetch(url);
      const data = await res.json();

      const nations = Array.isArray(data.nations)
        ? data.nations
        : (Array.isArray(data.nations?.nations) ? data.nations.nations : []);

      const opts = nations.map(v => `<option value="${v}">${v}</option>`).join("");
      nationSelect.innerHTML = `<option value="">הצג הכל</option>` + opts;

      if (nationSelect.value && !nations.includes(nationSelect.value)) {
        nationSelect.value = "";
      }
    } catch (e) {
      console.warn("Failed to load nations by filters:", e);
      nationSelect.innerHTML = `<option value="">הצג הכל</option>`;
    }
  }

  // מחליף – שומר בחירות קודמות ואינו מאפס בכוח
  async function loadPlayersByAllFilters(){
    if (!playerSelect1 && !playerSelect2) return;

    // שמירת בחירות וטקסטי חיפוש קודמים
    const prevP1 = playerSelect1?.value || "";
    const prevP2 = playerSelect2?.value || "";
    const prevInput1 = document.getElementById("player1Input")?.value || "";
    const prevInput2 = document.getElementById("player2Input")?.value || "";

    const f = getAllFilters();
    const qs = new URLSearchParams();
    if (f.position) qs.set("position", f.position);
    if (f.league)   qs.set("league",   f.league);
    if (f.squad)    qs.set("squad",    f.squad);
    if (f.nation)   qs.set("nation",   f.nation);

    const url = qs.toString()
      ? `${API_BASE}/players_filtered?${qs.toString()}`
      : `${API_BASE}/players`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      const players = Array.isArray(data.players) ? data.players : [];

      const setSelect = (sel, placeholder, prevSel, inputId, prevInputVal) => {
        if (!sel) return;

        // בונה את הרשימה המסוננת
        populateSelect(sel, players, placeholder);

        // אם הבחירה הקודמת לא קיימת בתוצאות – נצמיד אותה כדי לא לאבד
        if (prevSel && !players.includes(prevSel)) {
          const exists = [...sel.options].some(o => o.value === prevSel);
          if (!exists) {
            const opt = document.createElement("option");
            opt.value = prevSel;
            opt.textContent = prevSel;
            opt.dataset.pinned = "true";
            sel.insertBefore(opt, sel.firstChild);
          }
        }

        // שחזור בחירה
        if (prevSel) sel.value = prevSel;

        // שחזור טקסט חיפוש
        if (inputId) {
          const inp = document.getElementById(inputId);
          if (inp) inp.value = prevInputVal;
        }
      };

      setSelect(playerSelect1, "בחר שחקן ראשון", prevP1, "player1Input", prevInput1);
      setSelect(playerSelect2, "בחר שחקן שני",   prevP2, "player2Input", prevInput2);

    } catch (e) {
      console.error("שגיאה בטעינת שחקנים (מסננים):", e);
    }
  }

  // עדכון רשימת הקבוצות לפי הליגה (ולפי עמדה/לאום אם בחרת)
  async function refreshSquadsForLeague() {
    if (!squadSelect) return;

    const params = new URLSearchParams();
    if (leagueSelect && leagueSelect.value)     params.set("league",   leagueSelect.value);
    if (positionSelect && positionSelect.value) params.set("position", positionSelect.value);
    if (nationSelect && nationSelect.value)     params.set("nation",   nationSelect.value);

    try {
      const res = await fetch(`${API_BASE}/squads_filtered?${params.toString()}`);
      const data = await res.json();
      const squads = Array.isArray(data.squads) ? data.squads : [];
      populateSelect(squadSelect, squads, "הצג הכל");
      // לא מאפסים בכוח את הבחירה כאן
      if (squadSelect.value && !squads.includes(squadSelect.value)) {
        squadSelect.value = "";
      }
    } catch (e) {
      console.warn("Failed to refresh squads:", e);
      populateSelect(squadSelect, [], "הצג הכל");
    }
  }

  // מאזינים למסננים (סדר פעולות: לעדכן תלויים ואז שחקנים)
  positionSelect?.addEventListener("change", async () => {
    await loadNationsByFilters();
    await loadPlayersByAllFilters();
  });

  leagueSelect?.addEventListener("change", async () => {
    await refreshSquadsForLeague();
    await loadNationsByFilters();
    await loadPlayersByAllFilters();
  });

  squadSelect?.addEventListener("change", async () => {
    await loadNationsByFilters();
    await loadPlayersByAllFilters();
  });

  nationSelect?.addEventListener("change", loadPlayersByAllFilters);

  // אתחול
  (async function initUnifiedFilters(){
    await loadFacetsAll();
    await refreshSquadsForLeague();
    await loadNationsByFilters();
    await loadPlayersByAllFilters();
  })();

}); // סוף DOMContentLoaded
