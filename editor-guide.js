/* editor-guide.js - teaching for the cemetery editor (the same ideas as the ETS map editor, made for records work).

   - Help button (top bar): the tutorial from the start or any part, a glossary, and a Show Me for every tool.
   - Tutorial: a card over the map that walks through a first setup, pointing at the real buttons and ticking
     each step off when it's done. Opens by itself on a map with no cemeteries and no graves.
   - Getting Started: a checklist in the corner of the map until the first publish.
   - A "?" beside fields and sections with coded or confusing values, opening a short explanation in place.
   - Empty lists that explain themselves.
   - Before publishing: the data check runs, and anything that needs fixing is shown first (publishing is still allowed).
   No pop-ups: everything opens only when asked, except the tutorial on an empty map.
   Load it last in editor.html. Remove the <script> line and the editor works exactly as before. */
(function () {
  "use strict";
  if (typeof tab !== "function" || !document.querySelector(".top")) return;
  const mk = (t, props, kids) => { const e = document.createElement(t); Object.assign(e, props || {}); (kids || []).forEach(k => k != null && e.append(k)); return e; };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = { get: (k, d) => { try { const v = localStorage.getItem("edguide:" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { if (v == null) localStorage.removeItem("edguide:" + k); else localStorage.setItem("edguide:" + k, JSON.stringify(v)); } catch (e) { /* fine */ } } };
  const G = () => ({ S: typeof S !== "undefined" ? S : null, cems: typeof cems !== "undefined" && cems ? cems : [], ints: typeof ints !== "undefined" && ints ? ints : [],
    bounds: typeof bounds !== "undefined" && bounds ? bounds : { features: [] }, county: typeof county !== "undefined" ? county : null, ready: typeof ready !== "undefined" && !!ready, sel: typeof sel !== "undefined" ? sel : null });

  /* ---------- styles ---------- */
  document.head.append(mk("style", { textContent: `
  body.ed .eg-help{margin-left:auto!important;flex:none;padding:5px 14px!important;background:var(--card);border:1px solid var(--line-strong);border-radius:999px;font-weight:600;font-size:13px}
  body.ed .ed-actions{flex-wrap:wrap;gap:6px} body.ed .ed-actions>button{white-space:nowrap;padding:8px 12px}
  .eg-q{display:inline-grid;place-items:center;width:20px;height:20px;margin-left:6px;padding:0!important;border:1.5px solid var(--line-strong,#c9c2b4)!important;border-radius:50%!important;background:var(--card,#fff)!important;color:var(--muted,#6b6459)!important;font:800 11px/1 var(--font,system-ui)!important;vertical-align:1px;cursor:pointer;min-height:0!important;width:20px!important}
  .eg-q:hover,.eg-q[aria-expanded="true"]{border-color:var(--eg-accent)!important;color:var(--eg-accent)!important}
  .eg-qhelp{margin:4px 0 8px;padding:9px 11px;border-radius:10px;border-left:3px solid var(--eg-accent);background:var(--tint,#eef5f3);font-size:12.5px;line-height:1.5;color:var(--ink,#1f1b16);font-weight:400}
  .eg-teach{display:flex;gap:12px;align-items:center;margin:8px 0;padding:12px;border:1.5px dashed var(--line-strong,#c9c2b4);border-radius:14px;background:var(--card,#fff)}
  .eg-teach svg{flex:none} .eg-teach b{display:block;margin-bottom:3px} .eg-teach p{margin:0;font-size:12.5px;color:var(--muted,#6b6459);line-height:1.45}
  .eg-card{position:absolute;z-index:40;right:14px;top:14px;width:min(380px,calc(100% - 28px));max-height:calc(100% - 28px);overflow:auto;background:var(--card,#fff);color:var(--ink,#1f1b16);border-radius:20px;box-shadow:0 14px 40px rgba(31,27,22,.22);padding:16px 18px 14px;font:14px/1.5 var(--font,system-ui);animation:egPop .22s cubic-bezier(.2,.8,.2,1)}
  .eg-card[hidden]{display:none}
  .eg-part{font-size:11.5px;font-weight:800;letter-spacing:.04em;color:var(--eg-accent)}
  .eg-bar{height:5px;border-radius:9px;background:#ebe7dd;margin:6px 34px 10px 0;overflow:hidden} .eg-bar span{display:block;height:100%;background:var(--eg-accent);transition:width .3s}
  .eg-card h2{margin:0 0 6px;font-size:18px;font-weight:800;letter-spacing:-.01em}
  .eg-card p{margin:0 0 8px} .eg-card ul{margin:0 0 10px;padding-left:20px} .eg-card li{margin-bottom:3px}
  .eg-do{display:flex;gap:10px;align-items:flex-start;margin:10px 0 4px;padding:10px 12px;border-radius:12px;background:var(--tint,#eef5f3)}
  .eg-do .tick{flex:none;width:22px;height:22px;border-radius:50%;border:2px solid var(--line-strong,#c9c2b4);display:grid;place-items:center;font-size:12px;font-weight:900;color:#fff;margin-top:1px}
  .eg-do.done .tick{background:var(--eg-accent);border-color:var(--eg-accent)} .eg-do.done b{text-decoration:line-through;color:var(--muted)}
  .eg-x{position:absolute;top:10px;right:10px;width:34px;height:34px;padding:0!important;border:0!important;border-radius:50%!important;background:transparent!important;font-size:20px!important;color:var(--muted)!important;cursor:pointer}
  .eg-x:hover{background:#ebe7dd!important}
  .eg-foot{display:flex;gap:8px;align-items:center;margin-top:12px;flex-wrap:wrap} .eg-foot .grow{flex:1}
  .eg-card button.eg-b,.eg-modal button.eg-b,.eg-bubble button.eg-b{padding:8px 14px;border-radius:999px;border:1px solid var(--line-strong,#c9c2b4);background:var(--card,#fff);color:var(--ink);font:600 13.5px var(--font,system-ui);cursor:pointer;min-height:38px}
  button.eg-b.go{background:var(--eg-accent)!important;border-color:var(--eg-accent)!important;color:#fff!important}
  button.eg-b.quiet{border-color:transparent;color:var(--muted)}
  .eg-ring{position:fixed;z-index:2147483001;border-radius:12px;box-shadow:0 0 0 4px var(--eg-accent),0 0 0 9999px rgba(20,18,15,.28);pointer-events:none;animation:egPulse 1.4s ease-in-out infinite;transition:all .2s}
  @keyframes egPulse{50%{box-shadow:0 0 0 8px var(--eg-accent),0 0 0 9999px rgba(20,18,15,.28)}}
  .eg-bubble{position:fixed;z-index:2147483002;background:var(--card,#fff);border-radius:16px;padding:12px 14px;box-shadow:0 14px 40px rgba(31,27,22,.25);font:14px/1.45 var(--font,system-ui);color:var(--ink)}
  .eg-bubble p{margin:6px 0 10px} .eg-bubble .row{display:flex;gap:6px;justify-content:flex-end}
  .eg-gs{position:absolute;z-index:6;left:12px;bottom:12px;width:260px;background:var(--card,#fff);border-radius:16px;box-shadow:0 10px 30px rgba(31,27,22,.18);overflow:hidden;font:13.5px/1.4 var(--font,system-ui)}
  .eg-gs-head{display:flex;align-items:center;gap:8px;width:100%;padding:10px 14px 7px;border:0;background:none;font:inherit;cursor:pointer;text-align:left;color:var(--ink)}
  .eg-gs-head b{flex:1} .eg-gs-n{font-size:12px;font-weight:800;color:var(--eg-accent)}
  .eg-gs-bar{height:4px;margin:0 14px 6px;background:#ebe7dd;border-radius:9px;overflow:hidden} .eg-gs-bar span{display:block;height:100%;background:var(--eg-accent)}
  .eg-gs ul{list-style:none;margin:0;padding:2px 10px 4px} .eg-gs li{display:flex;align-items:center;gap:8px;padding:4px}
  .eg-gs li span.t{flex:1} .eg-gs li.done span.t{color:var(--muted);text-decoration:line-through}
  .eg-gs .tick{width:19px;height:19px;flex:none;border-radius:50%;border:2px solid var(--line-strong);display:grid;place-items:center;font-size:11px;font-weight:900;color:#fff}
  .eg-gs li.done .tick{background:var(--eg-accent);border-color:var(--eg-accent)}
  .eg-gs li button{padding:3px 10px;border-radius:999px;border:1px solid var(--line-strong);background:var(--card);font:600 12px var(--font);cursor:pointer;min-height:28px}
  .eg-gs .hide{display:block;margin:0 14px 10px auto;border:0;background:none;color:var(--muted);font-size:12px;text-decoration:underline;cursor:pointer}
  body.eg-touring .eg-gs{display:none}
  .eg-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(20,18,15,.45);display:flex;align-items:center;justify-content:center;padding:14px}
  .eg-modal{background:var(--card,#fff);color:var(--ink);border-radius:22px;max-width:640px;width:100%;max-height:90vh;overflow:auto;padding:20px 22px;box-shadow:0 20px 60px rgba(0,0,0,.3);font:14px/1.5 var(--font,system-ui);animation:egPop .22s cubic-bezier(.2,.8,.2,1)}
  .eg-modal h2{margin:0 0 6px;font-size:20px;font-weight:800} .eg-modal h3{margin:18px 0 8px;font-size:12px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted)}
  .eg-parts{display:flex;flex-wrap:wrap;gap:6px}
  .eg-topics{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
  .eg-topic{border:1px solid var(--line);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
  .eg-topic p{margin:0;font-size:12.5px;color:var(--muted);flex:1} .eg-topic button{align-self:flex-start}
  .eg-gloss{display:grid;grid-template-columns:max-content 1fr;gap:6px 14px;margin:0} .eg-gloss dt{font-weight:800} .eg-gloss dd{margin:0;color:var(--muted)}
  .eg-search{width:100%;padding:9px 14px;border:1px solid var(--line-strong);border-radius:999px;font:inherit;margin-bottom:10px}
  .eg-pub li{margin:4px 0}
  button.eg-nudge{animation:egNudge 1.2s ease-in-out infinite}
  @keyframes egNudge{50%{box-shadow:0 0 0 6px color-mix(in srgb,var(--eg-accent) 30%,transparent)}}
  .eg-missing{margin-top:8px;padding:9px 11px;border-radius:10px;background:#fdecec;color:#7a1f1f;font-size:12.5px;line-height:1.45}
  .eg-missing code{font-weight:700}
  @keyframes egPop{from{opacity:0;transform:translateY(-6px) scale(.98)}to{opacity:1;transform:none}}
  @media (max-width:700px){body.ed .top{grid-template-columns:1fr!important} body.ed .ed-brand{display:flex} body.ed .ed-actions{flex-wrap:wrap} body.ed .ed-actions>button{min-height:40px!important;padding:8px 12px!important}}
  @media (max-width:700px){.eg-card{left:10px;right:10px;width:auto;top:auto;bottom:10px;max-height:60%}.eg-gs{left:8px;right:8px;width:auto;bottom:8px}.eg-gloss{grid-template-columns:1fr}}
  @media (prefers-reduced-motion:reduce){.eg-ring,.eg-card,.eg-modal{animation:none}}
  ` }));

  // the guide's color: the map's theme color when it's a usable color, otherwise the standard teal,
  // so buttons like Next can never turn invisible
  function egColor() {
    let a = "";
    try { a = (typeof S !== "undefined" && S && S.colors && S.colors.accent) || getComputedStyle(document.documentElement).getPropertyValue("--accent").trim(); } catch (e) { /* fine */ }
    if (a && !/^#/.test(a) && /^[0-9a-f]{6}$/i.test(a)) a = "#" + a;
    document.documentElement.style.setProperty("--eg-accent", a && CSS.supports("color", a) ? a : "#01796F");
  }
  egColor();

  /* ---------- finding things on the page ---------- */
  const pane = id => document.getElementById(id);
  const byText = (root, sel, re) => [...(root || document).querySelectorAll(sel)].find(e => e.offsetParent !== null && re.test(e.textContent.trim()));
  const labelFor = (root, re) => { const l = byText(root, "label", re); return l ? (l.nextElementSibling && /^(INPUT|SELECT|TEXTAREA)$/.test(l.nextElementSibling.tagName) ? l.nextElementSibling : l) : null; };
  function openSection(root, re) { const s = byText(root, "summary", re); if (s && s.parentElement.tagName === "DETAILS") s.parentElement.open = true; return s; }

  /* ---------- Show Me: switch tab, point at the real control ---------- */
  function coach(el, title, text) {
    document.querySelectorAll(".eg-ring,.eg-bubble").forEach(x => x.remove());
    if (!el) { say(text); return; }
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect(), ring = mk("div", { className: "eg-ring" }), bub = mk("div", { className: "eg-bubble" });
    Object.assign(ring.style, { left: r.left - 5 + "px", top: r.top - 5 + "px", width: r.width + 10 + "px", height: r.height + 10 + "px" });
    bub.innerHTML = "<b>" + esc(title) + "</b><p>" + esc(text) + '</p><div class="row">' + (tourOpen() ? "" : '<button type="button" class="eg-b quiet" data-tour>Open the Tutorial</button>') + '<button type="button" class="eg-b go" data-ok>Got It</button></div>';
    document.body.append(ring, bub);
    const bw = Math.min(310, innerWidth - 24), below = r.bottom + 14 + 150 < innerHeight;
    Object.assign(bub.style, { width: bw + "px", left: Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2)) + "px", top: (below ? r.bottom + 14 : Math.max(12, r.top - 14 - bub.offsetHeight)) + "px" });
    const done = () => { ring.remove(); bub.remove(); document.removeEventListener("pointerdown", away, true); };
    const away = e => { if (!bub.contains(e.target)) done(); };
    setTimeout(() => document.addEventListener("pointerdown", away, true), 0);
    bub.querySelector("[data-ok]").onclick = done;
    const t = bub.querySelector("[data-tour]"); if (t) t.onclick = () => { done(); openTour(store.get("at", 0)); };
  }
  const firstCem = () => { const g = G(); return g.cems.find(r => ll(r)) || g.cems[0]; };
  function needCem() { if (G().sel) return true; const c = firstCem(); if (!c) { tab("cem"); say("Add a cemetery first."); return false; } pick(c.ID); return true; }
  const TOPICS = {
    open: { title: "Open Your Map", text: "File, then Open My Map Files (the folder on this computer) or Open Published Map (what's on the website now).", find: () => document.querySelector(".ed-actions > button:not(.ed-publish):not(.ed-gear):not(.eg-help)") },
    name: { title: "Map Name", text: "Setup → Map and Look, at the top. The county or group's name. It shows at the top of the map and in the browser tab.", find: () => { tab("set"); return pane("sname"); } },
    outline: { title: "County Outline", text: "Setup → Map and Look, County or Town Outline. Pick County, the state and type the name, then Find. The official Census outline is fetched, and the start view and allowed area are set from it.", find: () => { tab("set"); return pane("sgo") && pane("sgo").parentElement; } },
    area: { title: "Allowed Area and Starting View", text: "Setup → Map and Look, Allowed Area and Starting View. The red box is as far as visitors can scroll; Near Me only works inside it. Fit to Outline sets it from the county. Drag the red pin to change where the map starts.", find: () => { tab("set"); return pane("afit") && pane("afit").parentElement; } },
    colors: { title: "Colors", text: "Setup → Map and Look, Colors. The access colors visitors see on every cemetery dot, the page's own color, and the boundary and grave colors.", find: () => { tab("set"); return pane("cols"); } },
    contact: { title: "Contact and Notices", text: "Setup → Map and Look, Contact and Notices, after Colors. Who visitors and volunteers contact. It shows in the map's Notices and on the survey page. Laws and Reporting is optional: blank uses standard wording.", find: () => { tab("set"); return pane("ccname"); } },
    inbox: { title: "Survey Inbox", text: "Setup → Map and Look, Survey Inbox, after Contact and Notices. The address of the county's survey inbox (SETUP.md explains how to make one). Leave it blank until the inbox exists.", find: () => { tab("set"); return pane("sinbox"); } },
    overlays: { title: "Historical Overlays", text: "Setup → Map and Look, at the bottom. Old county maps laid over today's. Add one, then drag its corners until the roads line up.", find: () => { tab("set"); return pane("oadd"); } },
    addcem: { title: "Add a Cemetery", text: "Cemeteries tab, under the list. Press + Add Cemetery, then click the map where its main entrance or middle is.", find: () => { tab("cem"); return pane("cadd"); } },
    status: { title: "Status: In Place, Abandoned, Lost or Relocated", text: "The cemetery's form, first question. Lost means the exact spot is unknown: give a distance in feet or draw the suspected area as its boundary. Relocated means the graves were moved: pick where to and why.", find: () => { if (!needCem()) return null; tab("cem"); return labelFor(pane("cdet"), /^Status/); } },
    access: { title: "Can Visitors Get In?", text: "The cemetery's form, right after Status. Sets the dot's color and mark: Public Access (no mark), Permission Needed (bar), Private (slash), Inaccessible (X). Unknown stays gray.", find: () => { if (!needCem()) return null; tab("cem"); return labelFor(pane("cdet"), /^Can visitors get in/); } },
    boundary: { title: "Boundary", text: "The cemetery's form, below the fields. Draw Boundary puts a small box on the map; drag the white squares to the corners of the cemetery. Click the map to add a corner, double-click one to delete it.", find: () => { if (!needCem()) return null; tab("cem"); return openSection(pane("cdet"), /^Boundary/) || byText(pane("cdet"), "button", /boundary/i); } },
    entrances: { title: "Entrances", text: "The cemetery's form, after Boundary. + Add Entrance, then click the map. Main entrances are big green dots, side ones small light dots.", find: () => { if (!needCem()) return null; tab("cem"); return openSection(pane("cdet"), /^Entrances/) || byText(pane("cdet"), "button", /Add entrance/i); } },
    addgrave: { title: "Add a Grave", text: "Graves tab. Pick the cemetery, press + Add Grave and click where the stone is. A Marker ID is made for it.", find: () => { if (!needCem()) return null; tab("grv"); return byText(pane("gdet"), "button", /^\+ Add grave/i); } },
    stone: { title: "Shared Stones", text: "The grave's form, after its details. When several people share one stone, they share one Marker ID. Press + Add Another Person to This Stone. Moving the pin moves everyone on it.", find: () => { if (!needCem()) return null; tab("grv"); return byText(pane("gdet"), "button", /Another Person/i) || byText(pane("gdet"), "button", /^\+ Add grave/i); } },
    flags: { title: "Veteran, Pioneer and Above Ground", text: "The grave's form, below the shared-stone button. Veteran adds a thin ring on the map, Pioneer a small triangle, Above Ground turns the circle into a square. Several people on one stone show as an open circle or square.", find: () => { if (!needCem()) return null; tab("grv"); return byText(pane("gdet"), "label", /^Veteran$/) || byText(pane("gdet"), "button", /^\+ Add grave/i); } },
    photos: { title: "Photos", text: "The cemetery's form, after Entrances, and the grave's form at the bottom. Cemeteries take an entrance photo and two more. A grave takes a photo once it has a Marker ID. Big photos are fine: they're saved with your changes and published together.", find: () => { if (!needCem()) return null; tab("cem"); return openSection(pane("cdet"), /photo/i); } },
    check: { title: "Check Data", text: "File → Check Data. Lists likely mistakes, worst first: impossible dates, points far from their cemetery, clashing IDs. Each line has an Open button. It never changes anything.", find: () => document.querySelector(".ed-actions > button:not(.ed-publish):not(.ed-gear):not(.eg-help)") },
    review: { title: "Review", text: "The Review tab. Survey submissions from volunteers wait here for you to approve, fix or turn down. Nothing reaches the map until you approve it and publish.", find: () => { tab("inb"); return document.querySelector('.tabs button[data-t="inb"]'); } },
    publish: { title: "Publish", text: "The Publish button at the top. Sends every change (files and photos) to the website in one go. It runs the data check first. Until you publish, changes stay on this computer.", find: () => document.querySelector(".ed-publish") }
  };
  function showMe(k) { const t = TOPICS[k]; let el = null; try { el = t.find(); } catch (e) { /* fine */ } setTimeout(() => coach(el, t.title, t.text), 60); }

  /* ---------- the tutorial ---------- */
  const has = {
    name: () => !!(G().S && String(G().S.name || "").trim()),
    outline: () => { const c = G().county; return !!(c && ((c.features && c.features.length) || c.geometry)); },
    area: () => !!(G().S && Array.isArray(G().S.maxBounds)),
    cem: () => G().cems.length > 0,
    placed: () => G().cems.some(r => ll(r)),
    access: () => G().cems.some(r => String(r.ACCESS || "") !== ""),
    boundary: () => (G().bounds.features || []).some(f => f.geometry && /Polygon/.test(f.geometry.type)),
    grave: () => G().ints.length > 0,
    graves5: () => G().ints.length >= 5,
    photo: () => (typeof photos !== "undefined" && photos.size > 0) || G().cems.some(r => String(r.PHOTOS || "").trim()),
    published: () => !!store.get("published", 0),
    contact: () => { const c = (G().S && G().S.contact) || {}; return !!(c.name || c.email || c.phone); }
  };
  const STEPS = [
    { part: "Your County", title: "Welcome to the Map Editor",
      body: () => "<p>This walks through setting up a county's cemetery map: the county, a first cemetery, a first grave, then publishing. It points at the real buttons as you go, and ticks each step off when it sees it done.</p><p>Nothing goes on the website until you press <b>Publish</b>. <b>Help</b> at the top brings this back any time.</p>",
      task: () => G().ready ? null : ["Open your map: File, then Open My Map Files or Open Published Map. For a brand-new county, pick New County.", () => G().ready, "open"] },
    { part: "Your County", title: "Name the Map", body: () => "<p><b>Where:</b> Setup → Map and Look, at the top of the panel.</p><p>The county or group's name, like <b>Franklin County</b>. Visitors see it at the top of the map and in the tab. The short name (like FC) goes in the round badge on phones.</p>",
      task: () => ["Type the name in Map Name.", has.name, "name"] },
    { part: "Your County", title: "Find the County Outline", body: () => "<p><b>Where:</b> the next section down, County or Town Outline.</p><p>The editor fetches the official US Census outline. Pick <b>County</b>, the state, type the county's name and press <b>Find</b>, then pick it from the list.</p><p>That also sets the starting view and the allowed area from the county's size.</p>",
      task: () => ["Find the county outline.", has.outline, "outline"] },
    { part: "Your County", title: "Where Visitors Can Go", body: () => "<p><b>Where:</b> the next two sections, Allowed Area and Starting View.</p><p>The <b style=\"color:#c62828\">red box</b> is the allowed area. Visitors can't scroll outside it, and <b>Near Me</b> (their own dot) only works inside it, so nobody gets directions from three counties away.</p><p>The red pin is where the map opens. Drag it, or zoom to a good view and press <b>Use What I'm Looking At Now</b>.</p>",
      task: () => ["Press Fit to Outline (or Edit Box to drag it).", has.area, "area"] },
    { part: "Your County", title: "Colors", body: () => "<p><b>Where:</b> the next section, Colors.</p><p>Each cemetery dot is colored by <b>who can get in</b>, and every color also gets a mark so it works for color-blind visitors: Public (no mark), Permission Needed (bar), Private (slash), Inaccessible (X). Unknown stays gray.</p><p><b>Page Header</b> is the map's own color: buttons, the badge and the record pages.</p>",
      task: () => null, show: "colors" },
    { part: "Your County", title: "Contact and Notices", body: () => "<p><b>Where:</b> the next section, Contact and Notices.</p><p>Who visitors and volunteers should contact with questions or corrections, usually the commission or its chair. It shows in the map's <b>Notices</b> and on the survey page. Use a group email if you can, not a personal phone.</p><p><b>Laws and Reporting</b> is optional. Left blank, Indiana maps get Indiana's law and reporting steps, and maps elsewhere get general wording. If your state has its own rules, write them here.</p><p>Below it, <b>Survey Inbox</b> is where volunteers' surveys go. Leave it blank until the inbox is set up.</p>",
      task: () => ["Add a contact name, email or phone.", has.contact, "contact"] },
    { part: "Your First Cemetery", title: "Add a Cemetery", body: () => "<p><b>Where:</b> the <b>Cemeteries</b> tab, under the list.</p><p>Press <b>+ Add Cemetery</b>, then click the map where it is: its main entrance or the middle. An ID is made from your county's letters (like FC001).</p><p>Already have cemeteries? Pick one from the list instead.</p>",
      task: () => ["On the Cemeteries tab, add a cemetery, or pick one.", () => has.cem() && !!G().sel, "addcem"] },
    { part: "Your First Cemetery", title: "Status and Access", body: () => "<p><b>Where:</b> the cemetery's form. Status comes first, with Can Visitors Get In? right after it.</p><ul><li><b>Status</b>: In Place, Abandoned, <b>Lost</b> (exact spot unknown: give a distance in feet or draw the suspected area) or <b>Relocated</b> (graves moved: say where and why).</li><li><b>Can visitors get in?</b> sets the dot's color and mark. If you don't know, leave it Unknown rather than guess.</li><li><b>Official count</b> is stones counted; <b>Estimated</b> is plots suspected.</li></ul><p>The <b>?</b> beside a field explains it right there.</p>",
      task: () => ["Set Can Visitors Get In? for this cemetery.", has.access, "access"] },
    { part: "Your First Cemetery", title: "Boundary and Entrances", body: () => "<p><b>Where:</b> below the cemetery's fields: Boundary, then Entrances.</p><p><b>Draw Boundary</b> puts a small box on the map. Drag its white squares to the cemetery's corners; click the map to add a corner, double-click one to remove it. The aerial view (bottom right) helps.</p><p>Then <b>+ Add Entrance</b>: a main entrance is a big green dot, a side one is small.</p>",
      task: () => ["Draw this cemetery's boundary.", has.boundary, "boundary"] },
    { part: "Your First Grave", title: "Add a Grave", body: () => "<p><b>Where:</b> the <b>Graves</b> tab, with the cemetery picked.</p><p>Press <b>+ Add Grave</b> and click where the stone stands. It gets a <b>Marker ID</b> like <b>M-031-001</b>: the cemetery's number, then the stone's.</p>",
      task: () => ["Add a grave.", has.grave, "addgrave"] },
    { part: "Your First Grave", title: "One Stone, Several People", body: () => "<p><b>Where:</b> the grave's form, right after its details.</p><p>A couple or family on one stone share <b>one Marker ID</b>. Open the grave and press <b>+ Add Another Person to This Stone</b>. Each person still gets their own Person ID (001A, 001B), and moving the pin moves them all.</p><p>On the map a shared stone shows as an <b>open</b> circle; a single person is a solid one.</p>",
      task: () => null, show: "stone" },
    { part: "Your First Grave", title: "Flags, Sex and Photos", body: () => "<p><b>Where:</b> the grave's form, below the shared-stone button.</p><ul><li><b>Veteran</b> adds a thin ring, <b>Pioneer</b> a small triangle, <b>Above Ground</b> (mausoleum, vault) makes the marker a square.</li><li><b>Sex</b>: Female, Male, or Unknown. Leave it Unknown rather than guess from a name.</li><li><b>Writing on the stone</b>: type it as it reads, worn letters and all.</li><li>A grave photo can be added once it has a Marker ID.</li></ul>",
      task: () => null, show: "flags" },
    { part: "Check and Publish", title: "Check, Review, Publish", body: () => "<p><b>Where:</b> File → Check Data, the <b>Review</b> tab, and <b>Publish</b> at the top.</p><ul><li><b>File → Check Data</b> lists likely mistakes, worst first, each with an Open button.</li><li><b>Review</b> holds survey submissions from volunteers. Nothing reaches the map until you approve it.</li><li><b>Publish</b> sends everything (files and photos) in one go. It runs the check first and shows anything that needs fixing.</li></ul><p>Stuck later? <b>Help</b> at the top has every part of this and a Show Me for each tool.</p>",
      task: () => null, show: "publish" }
  ];
  const PARTS = [...new Set(STEPS.map(s => s.part))];
  let at = 0, card = null, poll = null;
  const tourOpen = () => !!(card && !card.hidden);
  function drawCard() {
    const s = STEPS[at], partNo = PARTS.indexOf(s.part), task = s.task && s.task();
    const done = task ? !!task[1]() : false;
    if (!card) { card = mk("div", { className: "eg-card", role: "dialog" }); card.setAttribute("aria-label", "Tutorial"); pane("map").append(card); }
    card.hidden = false; document.body.classList.add("eg-touring"); egColor();
    card.innerHTML = '<button type="button" class="eg-x" aria-label="Close the tutorial">×</button><div class="eg-part">Part ' + (partNo + 1) + " of " + PARTS.length + " · " + esc(s.part) + '</div><div class="eg-bar"><span style="width:' + Math.round((at + 1) / STEPS.length * 100) + '%"></span></div>' +
      "<h2>" + esc(s.title) + "</h2>" + s.body() +
      (task ? '<div class="eg-do' + (done ? " done" : "") + '"><span class="tick">' + (done ? "✓" : "") + "</span><div><b>" + esc(task[0]) + "</b>" + (done ? "<br><small>Done. Moving on…</small>" : "") + "</div></div>" : "") +
      '<div class="eg-foot">' + (task && task[2] || s.show ? '<button type="button" class="eg-b" data-show>Show Me</button>' : "") + '<span class="grow"></span>' +
      (at ? '<button type="button" class="eg-b" data-back>Back</button>' : "") +
      '<button type="button" class="eg-b go" data-next>' + (at === STEPS.length - 1 ? "Finish" : task && !done ? "Skip" : "Next") + "</button></div>";
    card.querySelector(".eg-x").onclick = () => closeTour(false);
    const sm = card.querySelector("[data-show]"); if (sm) sm.onclick = () => showMe(task && task[2] || s.show);
    const bk = card.querySelector("[data-back]"); if (bk) bk.onclick = () => go(-1);
    card.querySelector("[data-next]").onclick = () => { if (at === STEPS.length - 1) { closeTour(true); return; } go(1); };
    card._done = done; if (done && !card._doneAt) card._doneAt = Date.now();
    if (done) { const nx = card.querySelector("[data-next]"); if (nx && at < STEPS.length - 1) nx.classList.add("eg-nudge"); }
  }
  function go(d) { at = Math.max(0, Math.min(STEPS.length - 1, at + d)); store.set("at", at); drawCard(); }
  function openTour(step) {
    at = Math.max(0, Math.min(STEPS.length - 1, step || 0)); store.set("at", at); drawCard();
    clearInterval(poll); poll = setInterval(() => {
      if (!tourOpen()) return;
      const s = STEPS[at], t = s.task && s.task(); const d = t ? !!t[1]() : false;
      if (d !== card._done) { drawCard(); card._doneAt = d ? Date.now() : 0; return; }
      // done: move on by itself after a moment, but never while someone is still typing in a field
      const typing = document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && document.activeElement.closest("aside");
      if (d && at < STEPS.length - 1 && card._doneAt && Date.now() - card._doneAt > 1600 && !typing) { card._doneAt = 0; go(1); }
      if (d && typing) card._doneAt = Date.now();
    }, 700);
  }
  function closeTour(finished) {
    if (card) card.hidden = true; clearInterval(poll); document.body.classList.remove("eg-touring");
    document.querySelectorAll(".eg-ring,.eg-bubble").forEach(x => x.remove());
    if (finished) { store.set("done", 1); store.set("at", null); }
    else { try { sessionStorage.setItem("edguide:later", "1"); } catch (e) { /* fine */ } }
    checklist();
  }

  /* ---------- Help ---------- */
  const GLOSSARY = [
    ["Cemetery ID", "The cemetery's code, like FC031: your county's letters and a number. It never changes, even if the name does."],
    ["Marker ID", "One stone's code, like M-031-001: the cemetery's number, then the stone's. People on one stone share it."],
    ["Person ID", "One person's code on a stone, like 001A and 001B."],
    ["Shared Stone", "A stone with more than one person on it. Shown as an open circle (or open square if above ground)."],
    ["Above Ground", "A mausoleum, vault or crypt. Shown as a square instead of a circle."],
    ["Pioneer", "Someone the commission counts as a pioneer burial. A small triangle on the marker."],
    ["Veteran", "Someone who served. A thin ring around the marker."],
    ["Access", "Who can get in: Public, Permission Needed, Private, Inaccessible or Unknown. Sets the dot's color and mark."],
    ["Lost", "A cemetery whose exact spot is unknown. Shown with a ? and a shaded area where it's believed to be."],
    ["Relocated", "A cemetery whose graves were moved. Shown with waves (lake or reservoir) or an arrow (anything else)."],
    ["Official Count", "Stones actually counted (Grave Recorded)."],
    ["Estimated Count", "Plots suspected, including unmarked ones."],
    ["Boundary", "The cemetery's outline. For a Lost cemetery, it's the suspected area instead."],
    ["Allowed Area", "The red box visitors can't scroll out of. Near Me only works inside it."],
    ["Overlay", "An old map laid over today's, pinned by its corners."],
    ["Review", "Survey submissions waiting for approval."],
    ["Publish", "Sends your changes to the website. Until then they're only on this computer."]
  ];
  function openHelp() {
    const ov = mk("div", { className: "eg-ov" }), m = mk("div", { className: "eg-modal", role: "dialog" });
    const keys = Object.keys(TOPICS);
    m.innerHTML = "<h2>Help</h2><p>Take the tutorial again, jump to one part, or pick a tool and press Show Me.</p>" +
      '<div class="eg-parts"><button type="button" class="eg-b go" data-start>Start the Tutorial</button>' + PARTS.map((p, i) => '<button type="button" class="eg-b" data-part="' + i + '">' + (i + 1) + ". " + esc(p) + "</button>").join("") + "</div>" +
      '<h3>How Do I…</h3><input class="eg-search" placeholder="Search: boundary, photo, lost, publish…"><div class="eg-topics">' + keys.map(k => '<div class="eg-topic"><b>' + esc(TOPICS[k].title) + "</b><p>" + esc(TOPICS[k].text) + '</p><button type="button" class="eg-b" data-show="' + k + '">Show Me</button></div>').join("") + "</div>" +
      "<h3>Words Used Here</h3><dl class=\"eg-gloss\">" + GLOSSARY.map(([w, d]) => "<dt>" + esc(w) + "</dt><dd>" + esc(d) + "</dd>").join("") + "</dl>" +
      '<h3>Settings</h3><label style="display:flex;gap:8px;align-items:center;font-size:14px;font-weight:600;margin:0"><input type="checkbox" data-gs' + (store.get("gs_hidden", 0) ? "" : " checked") + "> Show the Getting Started list on the map</label>" +
      '<div class="eg-foot"><span class="grow"></span><button type="button" class="eg-b" data-close>Close</button></div>';
    ov.append(m); document.body.append(ov);
    const close = () => ov.remove();
    ov.addEventListener("click", e => { if (e.target === ov) close(); });
    m.querySelector("[data-close]").onclick = close;
    m.querySelector("[data-start]").onclick = () => { close(); openTour(0); };
    m.querySelectorAll("[data-part]").forEach(b => b.onclick = () => { close(); openTour(STEPS.findIndex(s => s.part === PARTS[+b.dataset.part])); });
    m.querySelectorAll("[data-show]").forEach(b => b.onclick = () => { close(); showMe(b.dataset.show); });
    m.querySelector(".eg-search").oninput = e => { const q = e.target.value.trim().toLowerCase(); m.querySelectorAll(".eg-topic").forEach(t => { t.hidden = !!q && !t.textContent.toLowerCase().includes(q); }); };
    m.querySelector("[data-gs]").onchange = e => { store.set("gs_hidden", e.target.checked ? null : 1); checklist(); };
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { close(); document.removeEventListener("keydown", k); } });
  }
  const actions = document.querySelector(".ed-actions");
  if (actions) { const hb = mk("button", { type: "button", className: "eg-help", textContent: "Help", title: "The tutorial, and Show Me for every tool" }); hb.onclick = e => { e.stopPropagation(); openHelp(); }; const brand = document.querySelector(".ed-brand"); if (brand) brand.append(hb); else actions.prepend(hb); }

  /* ---------- Getting Started ---------- */
  const GS = [["Name the Map", has.name, "name"], ["Outline the County", has.outline, "outline"], ["Add a Cemetery", has.placed, "addcem"], ["Draw Its Boundary", has.boundary, "boundary"],
    ["Record 5 Graves", has.graves5, "addgrave", () => Math.min(5, G().ints.length) + " of 5"], ["Add a Photo", has.photo, "photos"], ["Publish", has.published, "publish"]];
  let gsKey = "";
  function checklist() {
    let box = document.querySelector(".eg-gs");
    if (store.get("gs_hidden", 0) || !G().ready) { if (box) box.remove(); gsKey = ""; return; }
    if (!box) { box = mk("div", { className: "eg-gs" }); pane("map").append(box); }
    egColor();
    const n = GS.filter(g => g[1]()).length, folded = !!store.get("gs_folded", innerWidth <= 700 ? 1 : 0), all = n === GS.length;
    const key = n + "|" + folded + "|" + G().ints.length; if (key === gsKey) return; gsKey = key;
    box.innerHTML = '<button type="button" class="eg-gs-head" aria-expanded="' + !folded + '"><b>' + (all ? "All Done" : "Getting Started") + '</b><span class="eg-gs-n">' + n + " of " + GS.length + "</span><span>" + (folded ? "▸" : "▾") + '</span></button><div class="eg-gs-bar"><span style="width:' + Math.round(n / GS.length * 100) + '%"></span></div>' +
      (folded ? "" : "<ul>" + GS.map(([t, ok, k, sub], i) => { const d = ok(); return '<li class="' + (d ? "done" : "") + '"><span class="tick">' + (d ? "✓" : "") + '</span><span class="t">' + esc(t) + (sub && !d ? " <small>(" + esc(sub()) + ")</small>" : "") + "</span>" + (d ? "" : '<button type="button" data-k="' + k + '">Show Me</button>') + "</li>"; }).join("") + '</ul><button type="button" class="hide">Hide This List</button>');
    box.querySelector(".eg-gs-head").onclick = () => { store.set("gs_folded", folded ? 0 : 1); checklist(); };
    box.querySelectorAll("[data-k]").forEach(b => b.onclick = () => showMe(b.dataset.k));
    const h = box.querySelector(".hide"); if (h) h.onclick = () => { store.set("gs_hidden", 1); checklist(); say("Hidden. Bring it back from Help."); };
  }

  /* ---------- "?" beside fields and sections ---------- */
  const QHELP = [
    [/^Status$/, "In Place: the usual. Abandoned: no one looks after it. Lost: the exact spot is unknown (give a distance in feet, or draw the suspected area as its boundary). Relocated: the graves were moved."],
    [/^Can visitors get in/, "Sets the dot's color and mark on the map. Public Access: open to visit. Permission Needed: ask first. Private: private land. Inaccessible: can't be reached. Leave it Unknown rather than guess."],
    [/^Condition/, "Good, Fair, Poor or Extreme Damage from the last survey. Unknown means nobody has looked yet."],
    [/^Estimated grave count/, "Plots suspected, including unmarked ones, like \"12 stones visible, 30 plots suspected\" gives 30 here."],
    [/^Official grave count/, "Stones actually counted. In \"12 stones visible, 30 plots suspected\", this is 12."],
    [/^Still in use/, "Yes if burials still happen there."],
    [/^Veterans buried here/, "Yes adds a veteran icon to the card. It's set for you when a grave here is marked Veteran."],
    [/^Pioneers buried here/, "Yes adds a pioneer icon to the card."],
    [/^SHAARD ID/, "Indiana DNR's State Historic Architectural and Archaeological Research Database number, like CR-24-79. Keeps both lists matched."],
    [/^Section, Township, Range/, "The land survey location, like S34, T12N, R12E."],
    [/^Size/, "As recorded: feet (\"100' x 30'\") or acres. Set Size From Boundary measures the drawn outline."],
    [/^How far it could be from the pin/, "For a Lost cemetery: how far from the pin it might really be. Draws a shaded circle with that radius. A drawn boundary is used instead if there is one."],
    [/^Why it was relocated/, "Lake or reservoir moves show waves on the map; everything else shows an arrow."],
    [/^Graves moved to/, "The cemetery the graves went to. The two records then link to each other."],
    [/^Notes shown to visitors/, "Shown on the cemetery's card. Avoid anything private, like a landowner's phone number."],
    [/^How to find it/, "Directions in words, like \"Half a mile north of US 52\". Shown on the card."],
    [/^Originally buried at/, "If this person was moved here from a relocated cemetery, pick where from. Leave it at Here if not."],
    [/^Sex$/, "Female, Male or Unknown. Leave it Unknown rather than guess from a name."],
    [/^Stone Type/, "What the marker is. The two Above Ground types make the map marker a square."],
    [/^Writing on the stone/, "Type it as it reads, worn letters and all. Use [?] for letters you can't make out."],
    [/^Born$|^Died$/, "A full date if you have it, or just the year. Four-digit years are needed for the year sliders and the data check."],
    [/^Contact Name or Group/, "Usually the commission or the person in charge of the survey. Shown to visitors in Notices and on the survey page."],
    [/^Contact Email/, "Shown to the public, so use a group or office address if you have one."],
    [/^Contact Phone/, "Optional, and shown to the public. Leave it blank rather than use a personal number."],
    [/^Laws and Reporting/, "Optional. Blank uses Indiana's wording for Indiana maps and general wording elsewhere. Leave a blank line between paragraphs."],
    [/^Survey Inbox Address/, "The Cloudflare inbox address, starting with https://. The Cemetery ID Letters above are the county code the inbox knows this map by."],
    [/^Spam Check Site Key/, "Optional. Cloudflare Turnstile's site key. Only fill this in if the inbox has the matching TURNSTILE_SECRET; then public stories show a spam check."],
    [/^Cemetery ID Letters/, "The letters every new cemetery ID starts with, like FC for Franklin County. Existing IDs never change. They are also the county code the survey inbox uses, so only letters and numbers."]
  ];
  const SECHELP = [
    [/^Hazards/, "Dangers volunteers and visitors should know about. They show as a red warning icon on the card."],
    [/^Fence/, "Whether there's a fence and what kind. Some cemeteries have more than one type."],
    [/^Boundary/, "The cemetery's outline, drawn on the map. For a Lost cemetery, draw the area where it's believed to be instead."],
    [/^Entrances/, "Main entrances show as big green dots, side ones as small light dots. Drag them on the map to move them."],
    [/^More (grave )?details/, "Fields that are filled in less often. They're tucked away, not gone."],
    [/^Contact and Notices$/, "Who visitors contact, and the law and reporting text shown in the map's Notices."],
    [/^Survey Inbox$/, "Where surveys and stories are sent for review. Set it up once per county (see SETUP.md)."],
    [/^Colors$/, "Access colors for the cemetery dots, the page's own color, and the boundary, county and grave colors."],
    [/^Starting View$/, "Where the map opens for visitors. Zoom and move the map, then press the button."],
    [/^County or Town Outline$/, "The official Census outline. Finding it also sets the starting view and allowed area."],
    [/^Allowed Area$/, "The red box visitors can't scroll out of. Near Me only works inside it."],
    [/^Historical Overlays$/, "Old maps laid over today's, pinned by their corners. Visitors turn them on from Layers and Legend."]
  ];
  function addQ(target, text, after) {
    if (!target || target.querySelector(":scope > .eg-q")) return;
    const q = mk("button", { type: "button", className: "eg-q", textContent: "?" }); q.setAttribute("aria-label", "What is this?"); q.setAttribute("aria-expanded", "false");
    let box = null;
    q.addEventListener("click", e => { e.preventDefault(); e.stopPropagation();
      if (box) { box.remove(); box = null; q.setAttribute("aria-expanded", "false"); return; }
      box = mk("div", { className: "eg-qhelp", textContent: text }); (after() || target).after(box); q.setAttribute("aria-expanded", "true");
      const d = target.closest("details"); if (d) d.open = true; });
    target.append(q);
  }
  const art = body => '<svg viewBox="0 0 72 54" width="72" height="54" aria-hidden="true">' + body + "</svg>";
  const TEACH = {
    cems: ["No cemeteries yet", "Press <b>+ Add Cemetery</b> below, then click the map where it is. Or open your map files from <b>File</b> if you already have a list.", art('<rect x="4" y="6" width="64" height="42" rx="8" fill="#eef5f3"/><circle cx="36" cy="27" r="9" fill="var(--eg-accent)"/><circle cx="36" cy="27" r="9" fill="none" stroke="#fff" stroke-width="2"/>')],
    graves: ["No graves recorded here yet", "Press <b>+ Add Grave</b>, then click where the stone stands. People on one stone share its Marker ID.", art('<rect x="4" y="6" width="64" height="42" rx="8" fill="#eef5f3"/><circle cx="24" cy="27" r="6" fill="#3f3528"/><circle cx="40" cy="27" r="6" fill="none" stroke="#3f3528" stroke-width="3"/><rect x="50" y="21" width="12" height="12" fill="#3f3528"/>')],
    pick: ["Pick a cemetery first", "Graves belong to a cemetery. Pick one on the <b>Cemeteries</b> tab (or click its dot on the map), then come back here.", art('<rect x="4" y="6" width="64" height="42" rx="8" fill="#eef5f3"/><path d="M22 30l8 8 18-18" stroke="var(--eg-accent)" stroke-width="5" fill="none" stroke-linecap="round"/>')],
    overlays: ["No old maps yet", "Press <b>+ Add Overlay</b> and pick a scan of an old county map or plat, then drag its corners until the roads line up.", art('<rect x="8" y="8" width="56" height="38" rx="3" fill="#e8dcc4"/><path d="M8 22h56M8 34h56M26 8v38M46 8v38" stroke="#b49c74" stroke-width="1.5"/>')]
  };
  function teach(where, key, before) {
    if (!where || where.querySelector(":scope > .eg-teach")) return;
    const t = TEACH[key]; const b = mk("div", { className: "eg-teach" }); b.innerHTML = t[2] + "<div><b>" + t[0] + "</b><p>" + t[1] + "</p></div>";
    if (before) where.insertBefore(b, before); else where.append(b);
  }
  function decorate() {
    const aside = document.querySelector("aside"); if (!aside) return;
    aside.querySelectorAll("label").forEach(l => {
      if (l.querySelector("input[type=checkbox]")) return;
      const txt = (l.firstChild && l.firstChild.nodeType === 3 ? l.firstChild.textContent : l.textContent).trim();
      const h = QHELP.find(([re]) => re.test(txt)); if (h) addQ(l, h[1], () => l.nextElementSibling && /^(INPUT|SELECT|TEXTAREA)$/.test(l.nextElementSibling.tagName) ? l.nextElementSibling : null);
    });
    aside.querySelectorAll("details.ed-sec > summary").forEach(s => {
      const span = s.querySelector("span"); const txt = (span || s).textContent.trim();
      const h = SECHELP.find(([re]) => re.test(txt)); if (h) addQ(s, h[1], () => null);
    });
    aside.querySelectorAll("#set > h3").forEach(h3 => { const h = SECHELP.find(([re]) => re.test(h3.textContent.replace("?", "").trim())); if (h) addQ(h3, h[1], () => null); });
    // empty lists
    const g = G();
    const clist = pane("clist"); if (clist) { const e = clist.parentElement.querySelector(":scope > .eg-teach"); if (g.ready && !g.cems.length) teach(clist.parentElement, "cems", clist); else if (e) e.remove(); }
    const gdet = pane("gdet"); if (gdet) {
      if (!gdet.querySelector(".eg-teach")) {
        const sm = gdet.querySelector(":scope > small"); if (sm && /Pick a cemetery/.test(sm.textContent)) { sm.remove(); teach(gdet, "pick"); }
        else if (g.sel && !g.ints.some(x => x.CEMETERY_ID === g.sel)) { const list = gdet.querySelector(".list"); if (list && !list.children.length) { list.hidden = true; teach(gdet, "graves", list); } }
      }
    }
    const ol = pane("olist"); if (ol) { const e = ol.parentElement.querySelector(":scope > .eg-teach"); if (g.ready && !ol.children.length) { ol.hidden = true; teach(ol.parentElement, "overlays", ol); } else if (ol.children.length) { ol.hidden = false; if (e) e.remove(); } }
  }
  let deb = null;
  new MutationObserver(() => { clearTimeout(deb); deb = setTimeout(() => { decorate(); checklist(); }, 60); }).observe(document.querySelector("aside"), { childList: true, subtree: true });

  /* ---------- before publishing: show what needs fixing first ---------- */
  const pubBtn = document.querySelector(".ed-publish");
  if (pubBtn && window.DataCheck) {
    pubBtn.addEventListener("click", e => {
      if (pubBtn._egOk) { pubBtn._egOk = false; return; }
      let found = []; try { found = DataCheck.run(); } catch (err) { return; }
      const fix = found.filter(f => f.level === "fix");
      if (!fix.length) return;
      e.stopImmediatePropagation(); e.preventDefault();
      const ov = mk("div", { className: "eg-ov" }), m = mk("div", { className: "eg-modal eg-pub", role: "dialog" });
      m.innerHTML = "<h2>" + fix.length + (fix.length === 1 ? " Thing Needs" : " Things Need") + " Fixing</h2><p>These look like real mistakes (impossible dates, clashing IDs, graves with no cemetery). You can still publish, but they'd go on the website as they are.</p><ul>" +
        fix.slice(0, 8).map(f => "<li><b>" + esc(f.title) + "</b>: " + esc(f.text) + "</li>").join("") + (fix.length > 8 ? "<li>and " + (fix.length - 8) + " more</li>" : "") + "</ul>" +
        '<div class="eg-foot"><button type="button" class="eg-b" data-list>See the Full List</button><span class="grow"></span><button type="button" class="eg-b quiet" data-anyway>Publish Anyway</button><button type="button" class="eg-b go" data-cancel>Fix Them First</button></div>';
      ov.append(m); document.body.append(ov);
      m.querySelector("[data-cancel]").onclick = () => ov.remove();
      m.querySelector("[data-list]").onclick = () => { ov.remove(); DataCheck.show(); };
      m.querySelector("[data-anyway]").onclick = () => { ov.remove(); pubBtn._egOk = true; pubBtn.click(); };
    }, true);
  }
  // notice a finished publish (the editor says "Published" in its message line)
  const msgEl = pane("msg");
  if (msgEl) new MutationObserver(() => { if (/^Published/.test(msgEl.textContent.trim())) { store.set("published", 1); gsKey = ""; checklist(); } }).observe(msgEl, { childList: true, characterData: true, subtree: true });

  /* ---------- missing pieces: say which file didn't load, where the missing tool would be ---------- */
  function missing() {
    const out = [];
    if (!window.GHPublish || !document.querySelector(".ed-publish")) out.push(["publish.js", "Publish (and its ⚙ settings)"]);
    const inb = pane("inb");
    if (inb && ![...inb.children].some(x => !x.classList.contains("eg-teach"))) out.push(["inbox-tab.js", "the Review tab"]);
    const qst = pane("qst");
    if (qst && !qst.children.length) out.push(["questions-tab.js", "Setup → Survey Questions"]);
    if (!window.DataCheck) out.push(["data-check.js", "File → Check Data"]);
    return out;
  }
  function warnMissing() {
    const m = missing(); let bar = document.querySelector(".eg-missing");
    if (!m.length) { if (bar) bar.remove(); return; }
    if (!bar) { bar = mk("div", { className: "eg-missing", role: "alert" }); const top = document.querySelector(".top"); if (top) top.append(bar); }
    bar.innerHTML = "<b>Part of the editor didn't load.</b> " + m.map(([f, what]) => esc(what) + " needs <code>" + esc(f) + "</code>").join("; ") + ". Upload " + (m.length > 1 ? "those files" : "that file") + " to the same folder as editor.html, then reload.";
    m.forEach(([f]) => { if (f === "inbox-tab.js") { const inb = pane("inb"); if (inb && !inb.querySelector(".eg-teach")) { const b = mk("div", { className: "eg-teach" }); b.innerHTML = "<div><b>The Review tab didn't load</b><p>It needs <code>inbox-tab.js</code> in the same folder as editor.html. Upload it, then reload this page.</p></div>"; inb.append(b); } } });
  }
  setTimeout(warnMissing, 2500); setTimeout(warnMissing, 6000);

  /* ---------- start-up: the tutorial opens by itself on a first visit or a map with nothing in it ---------- */
  const nb = document.getElementById("new"); if (nb) nb.addEventListener("click", () => { later = false; try { sessionStorage.removeItem("edguide:later"); } catch (e) { /* fine */ } }, true);
  window.EditorGuide = { openTour, closeTour, openHelp, showMe, checklist, steps: STEPS, parts: PARTS };
  let later = false; try { later = !!sessionStorage.getItem("edguide:later"); } catch (e) { /* fine */ }
  let firstVisitDone = false, wasEmpty = false; const t0 = Date.now();
  setInterval(() => {
    const g = G();
    if (!firstVisitDone && !later && !g.ready && Date.now() - t0 > 4000 && !store.get("done", 0)) { firstVisitDone = true; openTour(store.get("at", 0)); return; }
    if (g.ready) firstVisitDone = true;
    // a map with nothing in it (a New County, or one just emptied): open the tutorial at Name the Map
    const empty = g.ready && !g.cems.length && !g.ints.length;
    if (empty && !wasEmpty && !tourOpen()) { openTour(1); }
    wasEmpty = empty;
  }, 800);
  setTimeout(() => { decorate(); checklist(); }, 300);
})();
