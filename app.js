/* ==========================================================
   Braise — logique de l'application (données fictives)
   ========================================================== */
(function () {
  "use strict";

  /* ---------- Données de démonstration ---------- */
  const STATUS = {
    free: { label: "Libre", color: "var(--free)" },
    booked: { label: "Réservée", color: "var(--booked)" },
    busy: { label: "Occupée", color: "var(--busy)" },
    bill: { label: "Addition", color: "var(--bill)" }
  };
  const ZONES = { salle: "Salle principale", terrasse: "Terrasse chauffée", bar: "Comptoir du chef" };

  const tables = [
    { id: "T1", zone: "salle", seats: 2, shape: "round", status: "free" },
    { id: "T2", zone: "salle", seats: 2, shape: "round", status: "free" },
    { id: "T3", zone: "salle", seats: 4, shape: "square", status: "busy", guest: "Famille Aubert" },
    { id: "T4", zone: "salle", seats: 4, shape: "square", status: "bill", guest: "Clément Noël" },
    { id: "T5", zone: "salle", seats: 6, shape: "long", status: "free" },
    { id: "T6", zone: "salle", seats: 4, shape: "square", status: "busy", guest: "Inès Garnier" },
    { id: "T7", zone: "salle", seats: 2, shape: "round", status: "free" },
    { id: "T8", zone: "salle", seats: 4, shape: "square", status: "booked", guest: "Hugo Lambert", resa: "r4" },
    { id: "T9", zone: "salle", seats: 8, shape: "long", status: "busy", guest: "Studio Vela" },
    { id: "T10", zone: "salle", seats: 4, shape: "square", status: "free" },
    { id: "T11", zone: "terrasse", seats: 2, shape: "round", status: "free" },
    { id: "T12", zone: "terrasse", seats: 4, shape: "square", status: "busy", guest: "Paul Mercier" },
    { id: "T13", zone: "terrasse", seats: 4, shape: "square", status: "free" },
    { id: "T14", zone: "terrasse", seats: 2, shape: "round", status: "free" },
    { id: "C1", zone: "bar", seats: 2, shape: "round", status: "free" },
    { id: "C2", zone: "bar", seats: 2, shape: "round", status: "busy", guest: "Lina Costa" },
    { id: "C3", zone: "bar", seats: 2, shape: "round", status: "free" }
  ];

  let resaSeq = 100;
  const reservations = [
    { id: "r1", time: "19:45", name: "Sofia Benali", guests: 2, note: "Anniversaire" },
    { id: "r2", time: "20:00", name: "Thomas Girard", guests: 4, note: "1 sans gluten" },
    { id: "r3", time: "20:15", name: "Nadia Ferhat", guests: 6, note: "Poussette" },
    { id: "r4", time: "20:30", name: "Hugo Lambert", guests: 4, note: "Habitué", table: "T8" },
    { id: "r5", time: "20:45", name: "Elsa Vidal", guests: 2, note: "Terrasse" },
    { id: "r6", time: "21:00", name: "Karim Haddad", guests: 3, note: "" },
    { id: "r7", time: "21:15", name: "Margaux Petit", guests: 2, note: "Vue sur la cuisine" },
    { id: "r8", time: "21:30", name: "Julien Roche", guests: 8, note: "Repas d'équipe" }
  ];

  const now = Date.now();
  const MIN = 60000;
  const tickets = [
    { id: "k1", table: "T3", col: "todo", start: now - 2 * MIN, items: [[2, "Tartare de bœuf"], [1, "Velouté de potimarron"], [1, "Burrata fumée"]] },
    { id: "k2", table: "C2", col: "todo", start: now - 1 * MIN, items: [[1, "Œuf parfait"], [1, "Poulpe grillé"]] },
    { id: "k3", table: "T9", col: "cooking", start: now - 17 * MIN, items: [[2, "Côte de bœuf"], [3, "Risotto aux cèpes"], [3, "Joue de porc"]] },
    { id: "k4", table: "T12", col: "cooking", start: now - 8 * MIN, items: [[2, "Chou-fleur rôti"], [2, "Poulpe grillé"]] },
    { id: "k5", table: "T6", col: "ready", start: now - 12 * MIN, items: [[2, "Brioche perdue"], [1, "Tarte chocolat"], [1, "Poire pochée"]] }
  ];
  let served = 14;

  const menu = [
    { id: "m1", cat: "entree", name: "Velouté de potimarron", desc: "Noisettes torréfiées, huile de sauge, crème crue.", price: 11, veg: true, gf: true },
    { id: "m2", cat: "entree", name: "Tartare de bœuf au couteau", desc: "Jaune confit, câpres frites, pain grillé à la braise.", price: 14, sig: true },
    { id: "m3", cat: "entree", name: "Burrata fumée", desc: "Betteraves rôties, vinaigrette au miel de châtaignier.", price: 13, veg: true, gf: true },
    { id: "m4", cat: "entree", name: "Œuf parfait", desc: "Champignons des bois, émulsion au parmesan.", price: 12, veg: true, gf: true },
    { id: "m5", cat: "plat", name: "Côte de bœuf maturée", desc: "Cuite au feu de bois, os à moelle, frites maison. Pour deux.", price: 68, gf: true, sig: true },
    { id: "m6", cat: "plat", name: "Poulpe grillé", desc: "Purée fumée, chorizo croustillant, citron brûlé.", price: 27, gf: true },
    { id: "m7", cat: "plat", name: "Risotto aux cèpes", desc: "Carnaroli, parmesan 24 mois, beurre noisette.", price: 22, veg: true, gf: true },
    { id: "m8", cat: "plat", name: "Joue de porc confite 12\u00a0h", desc: "Jus réduit au cidre, carottes glacées.", price: 24 },
    { id: "m9", cat: "plat", name: "Chou-fleur rôti entier", desc: "Tahini, grenade, herbes fraîches, dukkah.", price: 19, veg: true, gf: true },
    { id: "m10", cat: "dessert", name: "Brioche perdue", desc: "Caramel au beurre salé, glace vanille de Tahiti.", price: 10, veg: true, sig: true },
    { id: "m11", cat: "dessert", name: "Tarte chocolat noir", desc: "Ganache 70 %, fleur de sel, crème fouettée.", price: 9, veg: true },
    { id: "m12", cat: "dessert", name: "Poire pochée au vin épicé", desc: "Sorbet cassis, tuile aux amandes.", price: 9, veg: true, gf: true },
    { id: "m13", cat: "vin", name: "Côtes-du-Rhône rouge", desc: "Grenache et syrah, fruité et souple. Au verre.", price: 7, veg: true, gf: true },
    { id: "m14", cat: "vin", name: "Chablis", desc: "Chardonnay minéral, notes d'agrumes. Au verre.", price: 9, veg: true, gf: true },
    { id: "m15", cat: "vin", name: "Saint-Joseph", desc: "Syrah dense, poivre et fruits noirs. Bouteille.", price: 48, veg: true, gf: true },
    { id: "m16", cat: "vin", name: "Champagne brut", desc: "Bulles fines, brioche et pomme. À la coupe.", price: 12, veg: true, gf: true }
  ];
  menu.forEach(function (m) { m.available = true; });
  menu[7].available = false;

  const week = {
    days: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    full: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"],
    ca: [2140, 2980, 3410, 3920, 5860, 6740, 4380],
    couverts: [48, 66, 74, 85, 128, 146, 96]
  };
  const topDishes = [["Côte de bœuf maturée", 64], ["Tartare de bœuf", 51], ["Brioche perdue", 47], ["Risotto aux cèpes", 39], ["Poulpe grillé", 33]];

  /* ---------- Outils ---------- */
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const fmt = function (n) { return Math.round(n).toLocaleString("fr-FR"); };
  const norm = function (s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
  const esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const byId = function (list, id) { return list.find(function (x) { return x.id === id; }); };

  function animateNumber(el, to, dur) {
    const from = parseFloat(el.dataset.value || "0");
    el.dataset.value = String(to);
    if (reduced || dur === 0) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(from + (to - from) * e);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  const ICON_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const ICON_BAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5M12 16.5v.5"/><circle cx="12" cy="12" r="9"/></svg>';
  function toast(msg, bad) {
    const t = document.createElement("div");
    t.className = "toast" + (bad ? " bad" : "");
    t.setAttribute("role", bad ? "alert" : "status");
    t.innerHTML = (bad ? ICON_BAD : ICON_OK) + "<span></span>";
    t.lastChild.textContent = msg;
    $("#toasts").appendChild(t);
    setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 400); }, 2800);
  }

  /* ---------- Thème ---------- */
  const root = document.documentElement;
  function applyThemeLabel() {
    const dark = root.getAttribute("data-theme") !== "light";
    $("#themeToggle").setAttribute("aria-label", dark ? "Passer en thème clair" : "Passer en thème sombre");
    $('meta[name="theme-color"]').setAttribute("content", dark ? "#14110f" : "#f7f1e8");
  }
  $("#themeToggle").addEventListener("click", function () {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("braise-theme", next); } catch (e) { /* stockage indisponible */ }
    applyThemeLabel();
  });
  applyThemeLabel();

  /* ---------- Date du jour ---------- */
  (function () {
    const d = new Date();
    const s = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    $("#todayLabel").textContent = s.charAt(0).toUpperCase() + s.slice(1) + " · Service du soir";
  })();

  /* ---------- Indicateurs ---------- */
  function updateKpis(dur) {
    const d = dur === undefined ? 700 : dur;
    const covers = reservations.reduce(function (a, r) { return a + r.guests; }, 0);
    animateNumber($("#kpiCovers"), covers, d);
    $("#kpiCoversSub").textContent = reservations.length + " réservations ce soir";
    const occ = Math.round(tables.filter(function (t) { return t.status !== "free"; }).length / tables.length * 100);
    animateNumber($("#kpiOccupancy"), occ, d);
    $("#kpiOccBar").style.width = occ + "%";
    animateNumber($("#kpiTickets"), tickets.length, d);
    $("#kpiServed").textContent = served + " envoyés ce soir";
  }

  /* ---------- Plan de salle ---------- */
  const floor = $("#floor");
  let placing = null;
  let dragResa = null;
  let activeZone = "all";

  function seatsHtml(t) {
    if (t.shape === "long") return "";
    let h = '<span class="seats" aria-hidden="true">';
    for (let i = 0; i < t.seats; i++) {
      const a = (360 / t.seats) * i + (t.seats === 4 && t.shape === "round" ? 45 : 0);
      h += '<i style="--a:' + a + 'deg;--r:calc(-50cqw - 1px)"></i>';
    }
    return h + "</span>";
  }

  function canPlace(t, r) { return t.status === "free" && t.seats >= r.guests; }

  function renderFloor() {
    floor.innerHTML = "";
    Object.keys(ZONES).forEach(function (z) {
      const zone = document.createElement("div");
      zone.className = "zone zone-" + z;
      zone.dataset.zone = z;
      zone.hidden = activeZone !== "all" && activeZone !== z;
      zone.innerHTML = '<span class="zone-title">' + ZONES[z] + '</span><div class="zone-grid"></div>';
      const grid = zone.lastChild;
      tables.filter(function (t) { return t.zone === z; }).forEach(function (t) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "table " + t.shape;
        b.dataset.id = t.id;
        b.dataset.status = t.status;
        b.style.containerType = "inline-size";
        if (placing && canPlace(t, placing)) b.classList.add("can-place");
        b.setAttribute("aria-label", "Table " + t.id + ", " + t.seats + " places, " + STATUS[t.status].label + (t.guest ? ", " + t.guest : ""));
        b.innerHTML = seatsHtml(t) + '<span class="t-id">' + t.id + '</span><span class="t-meta">' + t.seats + " pers.</span>" +
          (t.guest ? '<span class="t-guest">' + esc(t.guest) + "</span>" : "");
        grid.appendChild(b);
      });
      floor.appendChild(zone);
    });
    floor.classList.toggle("only-one", activeZone !== "all");
    floor.classList.toggle("placing", !!placing);
    renderLegend();
  }

  function renderLegend() {
    $("#legend").innerHTML = Object.keys(STATUS).map(function (k) {
      const n = tables.filter(function (t) { return t.status === k; }).length;
      return '<li data-status="' + k + '"><i style="background:' + STATUS[k].color + '"></i>' + STATUS[k].label + " <b>" + n + "</b></li>";
    }).join("");
  }

  function flashTable(id) {
    const el = floor.querySelector('[data-id="' + id + '"]');
    if (el) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  }

  $("#zoneFilter").addEventListener("click", function (e) {
    const b = e.target.closest(".chip");
    if (!b) return;
    activeZone = b.dataset.zone;
    $$(".chip", this).forEach(function (c) {
      const on = c === b;
      c.classList.toggle("is-on", on);
      c.setAttribute("aria-pressed", String(on));
    });
    renderFloor();
  });

  function assign(resa, table) {
    if (!canPlace(table, resa)) {
      toast(table.status !== "free" ? "La table " + table.id + " n'est pas libre." : "La table " + table.id + " est trop petite pour " + resa.guests + " personnes.", true);
      return false;
    }
    table.status = "booked";
    table.guest = resa.name;
    table.resa = resa.id;
    resa.table = table.id;
    stopPlacing();
    renderFloor();
    renderResas();
    updateKpis();
    flashTable(table.id);
    toast(resa.name + " placé·e à la table " + table.id);
    return true;
  }

  function unassign(resa) {
    const t = byId(tables, resa.table);
    if (t && t.resa === resa.id) { t.status = "free"; delete t.guest; delete t.resa; }
    delete resa.table;
  }

  function startPlacing(resa) {
    placing = resa;
    $("#placingText").textContent = "Placer " + resa.name + " (" + resa.guests + " pers.) : choisissez une table";
    $("#placingBanner").hidden = false;
    renderFloor();
    const first = floor.querySelector(".can-place");
    if (window.matchMedia("(max-width: 1100px)").matches) $("#salle").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    if (first) first.focus({ preventScroll: true });
    else toast("Aucune table libre ne convient pour " + resa.guests + " personnes.", true);
  }
  function stopPlacing() {
    placing = null;
    $("#placingBanner").hidden = true;
    floor.classList.remove("placing");
    $$(".table.can-place", floor).forEach(function (t) { t.classList.remove("can-place"); });
  }
  $("#cancelPlacing").addEventListener("click", function () { stopPlacing(); renderFloor(); });

  floor.addEventListener("click", function (e) {
    const el = e.target.closest(".table");
    if (!el) return;
    const t = byId(tables, el.dataset.id);
    if (placing) { assign(placing, t); return; }
    openTable(t, el);
  });

  /* glisser-déposer : réservation -> table */
  floor.addEventListener("dragover", function (e) {
    const el = e.target.closest(".table");
    if (!el || !dragResa) return;
    const ok = canPlace(byId(tables, el.dataset.id), dragResa);
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    $$(".table.drop-ok, .table.drop-bad", floor).forEach(function (x) { if (x !== el) x.classList.remove("drop-ok", "drop-bad"); });
    el.classList.add(ok ? "drop-ok" : "drop-bad");
  });
  floor.addEventListener("dragleave", function (e) {
    const el = e.target.closest(".table");
    if (el && !el.contains(e.relatedTarget)) el.classList.remove("drop-ok", "drop-bad");
  });
  floor.addEventListener("drop", function (e) {
    const el = e.target.closest(".table");
    if (!el || !dragResa) return;
    e.preventDefault();
    el.classList.remove("drop-ok", "drop-bad");
    assign(dragResa, byId(tables, el.dataset.id));
    dragResa = null;
  });

  /* ---------- Réservations ---------- */
  function renderResas(newId) {
    reservations.sort(function (a, b) { return a.time.localeCompare(b.time); });
    $("#resaCount").textContent = reservations.length;
    $("#resaList").innerHTML = reservations.map(function (r) {
      return '<li class="resa' + (r.table ? " placed" : "") + (r.id === newId ? " is-new" : "") + '" data-id="' + r.id + '"' + (r.table ? "" : ' draggable="true"') + ">" +
        '<span class="resa-time">' + r.time + "</span>" +
        '<span style="min-width:0"><span class="resa-name">' + esc(r.name) + '</span><br><span class="resa-meta">' + r.guests + " pers." + (r.note ? " · " + esc(r.note) : "") + "</span></span>" +
        (r.table
          ? '<span style="display:grid;justify-items:end;gap:2px"><span class="resa-tag">' + r.table + '</span><button class="btn btn-ghost btn-sm" type="button" data-act="unplace" aria-label="Retirer ' + esc(r.name) + ' de la table ' + r.table + '">Retirer</button></span>'
          : '<button class="btn btn-ghost btn-sm" type="button" data-act="place" aria-label="Placer ' + esc(r.name) + '">Placer</button>') +
        "</li>";
    }).join("");
  }

  $("#resaList").addEventListener("click", function (e) {
    const b = e.target.closest("button[data-act]");
    if (!b) return;
    const r = byId(reservations, b.closest(".resa").dataset.id);
    if (b.dataset.act === "place") startPlacing(r);
    else {
      const tid = r.table;
      unassign(r);
      renderFloor(); renderResas(); updateKpis();
      toast("Table " + tid + " libérée");
    }
  });
  $("#resaList").addEventListener("dragstart", function (e) {
    const li = e.target.closest(".resa");
    if (!li) return;
    dragResa = byId(reservations, li.dataset.id);
    li.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", li.dataset.id);
    placing = dragResa;
    floor.classList.add("placing");
    $$(".table", floor).forEach(function (t) { t.classList.toggle("can-place", canPlace(byId(tables, t.dataset.id), dragResa)); });
  });
  $("#resaList").addEventListener("dragend", function (e) {
    const li = e.target.closest(".resa");
    if (li) li.classList.remove("dragging");
    dragResa = null;
    if (placing && $("#placingBanner").hidden) { placing = null; floor.classList.remove("placing"); $$(".table", floor).forEach(function (t) { t.classList.remove("can-place", "drop-ok", "drop-bad"); }); }
  });

  /* ---------- Modales ---------- */
  let lastFocus = null;
  function openModal(m, trigger) {
    lastFocus = trigger || document.activeElement;
    m.hidden = false;
    document.body.style.overflow = "hidden";
    const f = m.querySelector("input, select, .status-opt, button:not(.modal-x)");
    if (f) setTimeout(function () { f.focus(); }, 30);
  }
  function closeModal(m) {
    m.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  $$(".modal").forEach(function (m) {
    m.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeModal(m); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    const m = $$(".modal").find(function (x) { return !x.hidden; });
    if (!m) return;
    const f = $$("button, input, select", m).filter(function (x) { return !x.disabled && x.getClientRects().length > 0; });
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (i === -1) { e.preventDefault(); f[0].focus(); }
    else if (e.shiftKey && i === 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    const open = $$(".modal").find(function (m) { return !m.hidden; });
    if (open) closeModal(open);
    else if (placing) { stopPlacing(); renderFloor(); }
  });

  /* modale table */
  let currentTable = null;
  function openTable(t, trigger) {
    currentTable = t;
    $("#tmZone").textContent = ZONES[t.zone];
    $("#tmTitle").textContent = "Table " + t.id;
    $("#tmInfo").textContent = t.seats + " places · " + STATUS[t.status].label;
    const r = t.resa ? byId(reservations, t.resa) : null;
    const g = $("#tmGuest");
    if (t.guest) {
      g.hidden = false;
      g.innerHTML = "<b>" + esc(t.guest) + "</b>" + (r ? '<span class="muted">Réservation de ' + r.time + " · " + r.guests + " pers." + (r.note ? " · " + esc(r.note) : "") + "</span>" : '<span class="muted">Clients installés</span>');
    } else g.hidden = true;
    $("#tmStatus").innerHTML = Object.keys(STATUS).map(function (k) {
      return '<button type="button" class="status-opt" data-status="' + k + '" aria-pressed="' + (t.status === k) + '"><i style="background:' + STATUS[k].color + '"></i>' + STATUS[k].label + "</button>";
    }).join("");
    $("#tmFree").disabled = t.status === "free";
    openModal($("#tableModal"), trigger);
  }
  function setStatus(t, s) {
    if (s === "free") {
      const r = t.resa ? byId(reservations, t.resa) : null;
      if (r) delete r.table;
      t.status = "free"; delete t.guest; delete t.resa;
    } else {
      t.status = s;
      if (!t.guest) t.guest = s === "booked" ? "Sans nom" : "Clients sans réservation";
    }
    renderFloor(); renderResas(); updateKpis();
    flashTable(t.id);
  }
  $("#tmStatus").addEventListener("click", function (e) {
    const b = e.target.closest(".status-opt");
    if (!b || !currentTable) return;
    setStatus(currentTable, b.dataset.status);
    toast("Table " + currentTable.id + " : " + STATUS[b.dataset.status].label.toLowerCase());
    closeModal($("#tableModal"));
  });
  $("#tmFree").addEventListener("click", function () {
    if (!currentTable) return;
    setStatus(currentTable, "free");
    toast("Table " + currentTable.id + " libérée");
    closeModal($("#tableModal"));
  });

  /* ---------- Formulaire de réservation ---------- */
  const form = $("#bookingForm");
  let tried = false;
  $("#openBooking").addEventListener("click", function (e) { openModal($("#bookingModal"), e.currentTarget); });

  form.addEventListener("click", function (e) {
    const s = e.target.closest(".step");
    if (!s) return;
    const inp = $("#bkGuests");
    const v = Math.min(10, Math.max(1, (parseInt(inp.value, 10) || 0) + Number(s.dataset.step)));
    inp.value = v;
    if (tried) validate();
  });

  function setErr(id, msg) {
    const inp = $("#" + id);
    $("#" + id + "Err").textContent = msg || "";
    if (msg) { inp.setAttribute("aria-invalid", "true"); inp.setAttribute("aria-describedby", id + "Err"); }
    else { inp.removeAttribute("aria-invalid"); inp.removeAttribute("aria-describedby"); }
    return !msg;
  }
  function validate() {
    const name = $("#bkName").value.trim();
    const phone = $("#bkPhone").value.replace(/[\s.\-]/g, "");
    const time = $("#bkTime").value;
    const g = Number($("#bkGuests").value);
    const ok = [
      setErr("bkName", /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,40}$/.test(name) && /[A-Za-zÀ-ÿ]{2}/.test(name) ? "" : "Indiquez le nom du client (2 lettres minimum)."),
      setErr("bkPhone", /^(?:\+33|0)[1-9]\d{8}$/.test(phone) ? "" : "Numéro invalide (ex. 06 12 34 56 78)."),
      setErr("bkTime", time ? "" : "Choisissez une heure."),
      setErr("bkGuests", Number.isInteger(g) && g >= 1 && g <= 10 ? "" : "Entre 1 et 10 couverts.")
    ];
    return ok.every(Boolean);
  }
  form.addEventListener("input", function () { if (tried) validate(); });
  form.addEventListener("change", function () { if (tried) validate(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    tried = true;
    if (!validate()) {
      const bad = form.querySelector('[aria-invalid="true"]');
      if (bad) bad.focus();
      return;
    }
    const r = {
      id: "r" + (++resaSeq),
      time: $("#bkTime").value,
      name: $("#bkName").value.trim().replace(/\s+/g, " "),
      guests: Number($("#bkGuests").value),
      note: $("#bkNote").value.trim()
    };
    reservations.push(r);
    renderResas(r.id);
    updateKpis();
    form.reset();
    $("#bkGuests").value = 2;
    tried = false;
    $$("[aria-invalid]", form).forEach(function (x) { x.removeAttribute("aria-invalid"); });
    $$(".err", form).forEach(function (x) { x.textContent = ""; });
    closeModal($("#bookingModal"));
    toast("Réservation confirmée : " + r.name + " à " + r.time);
  });

  /* ---------- Cuisine ---------- */
  const COLS = ["todo", "cooking", "ready"];
  let dragTicket = null;

  function elapsed(t) { return Math.max(0, Math.floor((Date.now() - t.start) / MIN)); }

  function renderBoard() {
    COLS.forEach(function (c) {
      const body = $('[data-drop="' + c + '"]');
      const list = tickets.filter(function (t) { return t.col === c; });
      $('[data-count-for="' + c + '"]').textContent = list.length;
      body.innerHTML = list.length ? list.map(function (t) {
        const m = elapsed(t);
        const last = c === "ready";
        return '<li class="ticket" draggable="true" data-id="' + t.id + '">' +
          '<div class="ticket-top"><span class="ticket-table">Table ' + t.table + '</span><span class="timer' + (m >= 15 ? " late" : "") + '">' + m + " min</span></div>" +
          "<ul>" + t.items.map(function (i) { return "<li><b>" + i[0] + "×</b>" + esc(i[1]) + "</li>"; }).join("") + "</ul>" +
          '<div class="ticket-foot"><span class="muted">#' + t.id.slice(1).padStart(3, "0") + '</span><button type="button" class="advance" data-id="' + t.id + '">' + (last ? "Envoyer ✓" : "Avancer →") + "</button></div></li>";
      }).join("") : '<li class="col-empty">Rien ici pour le moment</li>';
    });
  }

  function moveTicket(t, col) {
    if (col === "sent") {
      tickets.splice(tickets.indexOf(t), 1);
      served++;
      toast("Table " + t.table + " envoyée en salle");
    } else {
      if (t.col === col) return;
      t.col = col;
      if (col === "cooking") toast("Table " + t.table + " : en cuisine");
      if (col === "ready") toast("Table " + t.table + " : prêt à envoyer");
    }
    renderBoard();
    updateKpis(300);
  }

  const board = $("#board");
  board.addEventListener("click", function (e) {
    const b = e.target.closest(".advance");
    if (!b) return;
    const t = byId(tickets, b.dataset.id);
    const i = COLS.indexOf(t.col);
    moveTicket(t, i === COLS.length - 1 ? "sent" : COLS[i + 1]);
  });
  board.addEventListener("dragstart", function (e) {
    const li = e.target.closest(".ticket");
    if (!li) return;
    dragTicket = byId(tickets, li.dataset.id);
    li.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", li.dataset.id);
  });
  board.addEventListener("dragend", function (e) {
    const li = e.target.closest(".ticket");
    if (li) li.classList.remove("dragging");
    $$(".col-body.over", board).forEach(function (c) { c.classList.remove("over"); });
    dragTicket = null;
  });
  board.addEventListener("dragover", function (e) {
    const body = e.target.closest(".col-body");
    if (!body || !dragTicket) return;
    e.preventDefault();
    $$(".col-body.over", board).forEach(function (c) { if (c !== body) c.classList.remove("over"); });
    body.classList.add("over");
  });
  board.addEventListener("drop", function (e) {
    const body = e.target.closest(".col-body");
    if (!body || !dragTicket) return;
    e.preventDefault();
    body.classList.remove("over");
    moveTicket(dragTicket, body.dataset.drop);
    dragTicket = null;
  });
  setInterval(renderTimers, 30000);
  function renderTimers() {
    $$(".ticket", board).forEach(function (li) {
      const t = byId(tickets, li.dataset.id);
      if (!t) return;
      const m = elapsed(t);
      const el = $(".timer", li);
      el.textContent = m + " min";
      el.classList.toggle("late", m >= 15);
    });
  }

  /* ---------- Carte ---------- */
  const mf = { cat: "all", q: "", veg: false, gf: false };
  const CAT = { entree: "Entrée", plat: "Plat", dessert: "Dessert", vin: "Vin" };
  function renderMenu() {
    const q = norm(mf.q.trim());
    const list = menu.filter(function (m) {
      return (mf.cat === "all" || m.cat === mf.cat) &&
        (!mf.veg || m.veg) && (!mf.gf || m.gf) &&
        (!q || norm(m.name + " " + m.desc).indexOf(q) !== -1);
    });
    const off = list.filter(function (m) { return !m.available; }).length;
    $("#menuCount").textContent = list.length + (list.length > 1 ? " plats" : " plat") + (off ? " · " + off + " épuisé" + (off > 1 ? "s" : "") : "");
    $("#menuEmpty").hidden = list.length > 0;
    $("#menuGrid").innerHTML = list.map(function (m, i) {
      const tags = ['<span class="tag">' + CAT[m.cat] + "</span>"];
      if (m.sig) tags.push('<span class="tag sig">Signature</span>');
      if (m.veg && m.cat !== "vin") tags.push('<span class="tag veg">Végétarien</span>');
      if (m.gf && m.cat !== "vin") tags.push('<span class="tag gf">Sans gluten</span>');
      return '<li class="dish' + (m.available ? "" : " off") + '" data-id="' + m.id + '" style="animation-delay:' + Math.min(i, 10) * 30 + 'ms">' +
        '<div class="dish-top"><h3>' + esc(m.name) + '</h3><span class="price">' + m.price + " €</span></div>" +
        "<p>" + esc(m.desc) + "</p>" +
        '<div class="tags">' + tags.join("") + "</div>" +
        '<div class="dish-foot">' + (m.available ? '<span class="muted" style="font-size:12.5px">À la carte</span>' : '<span class="sold">Épuisé</span>') +
        '<button type="button" class="switch" role="switch" aria-checked="' + m.available + '" aria-label="Disponibilité de ' + esc(m.name) + '"><span>' + (m.available ? "Disponible" : "Indisponible") + "</span><i></i></button></div></li>";
    }).join("");
  }
  $("#menuSearch").addEventListener("input", function () { mf.q = this.value; renderMenu(); });
  $("#fVeg").addEventListener("change", function () { mf.veg = this.checked; renderMenu(); });
  $("#fGf").addEventListener("change", function () { mf.gf = this.checked; renderMenu(); });
  const tabs = $$("#menuTabs .tab");
  function selectTab(tab) {
    tabs.forEach(function (t) { const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
    mf.cat = tab.dataset.cat;
    renderMenu();
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", function () { selectTab(t); });
    t.addEventListener("keydown", function (e) {
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j === null) return;
      e.preventDefault();
      tabs[j].focus();
      selectTab(tabs[j]);
    });
  });
  $("#menuGrid").addEventListener("click", function (e) {
    const s = e.target.closest(".switch");
    if (!s) return;
    const m = byId(menu, s.closest(".dish").dataset.id);
    m.available = !m.available;
    renderMenu();
    const again = $('.dish[data-id="' + m.id + '"] .switch');
    if (again) again.focus({ preventScroll: true });
    toast(m.available ? m.name + " est de retour à la carte" : m.name + " marqué comme épuisé", !m.available);
  });

  /* ---------- Graphique ---------- */
  let metric = "ca";
  const chart = $("#chart");
  const tip = $("#chartTip");
  function unit(v) { return metric === "ca" ? fmt(v) + " €" : fmt(v) + " couverts"; }
  function renderChart(first) {
    const data = week[metric];
    const max = Math.max.apply(null, data);
    const peak = data.indexOf(max);
    if (first) {
      chart.innerHTML = week.days.map(function (d, i) {
        return '<button type="button" class="bar" data-i="' + i + '" style="--d:' + i * 70 + 'ms"><i></i><span>' + d + "</span></button>";
      }).join("");
    }
    $$(".bar", chart).forEach(function (b, i) {
      b.style.setProperty("--h", (data[i] / max * 100).toFixed(1) + "%");
      b.classList.toggle("peak", i === peak);
      b.setAttribute("aria-label", week.full[i] + " : " + unit(data[i]));
    });
    const total = data.reduce(function (a, b) { return a + b; }, 0);
    $("#chartLabel").textContent = metric === "ca" ? "Chiffre d'affaires de la semaine" : "Couverts servis dans la semaine";
    animateNumber($("#chartTotal"), total, first ? 0 : 600);
    $("#chartUnit").textContent = metric === "ca" ? " €" : " couverts";
    $("#chartPeak").textContent = week.full[peak] + " · " + unit(max);
    chart.setAttribute("aria-label", "Graphique : " + $("#chartLabel").textContent.toLowerCase() + ", total " + unit(total));
  }
  function showTip(b) {
    const i = Number(b.dataset.i);
    const card = chart.parentElement.getBoundingClientRect();
    const r = b.querySelector("i").getBoundingClientRect();
    tip.textContent = week.full[i] + " · " + unit(week[metric][i]);
    tip.style.left = (r.left + r.width / 2 - card.left) + "px";
    tip.style.top = (r.top - card.top - 6) + "px";
    tip.hidden = false;
  }
  chart.addEventListener("mouseover", function (e) { const b = e.target.closest(".bar"); if (b) showTip(b); });
  chart.addEventListener("focusin", function (e) { const b = e.target.closest(".bar"); if (b) showTip(b); });
  chart.addEventListener("mouseleave", function () { tip.hidden = true; });
  chart.addEventListener("focusout", function () { tip.hidden = true; });
  $("#metricSwitch").addEventListener("click", function (e) {
    const b = e.target.closest(".seg-btn");
    if (!b || b.dataset.metric === metric) return;
    metric = b.dataset.metric;
    $$(".seg-btn", this).forEach(function (x) { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", String(on)); });
    tip.hidden = true;
    renderChart(false);
  });

  function renderTop() {
    const max = topDishes[0][1];
    $("#topList").innerHTML = topDishes.map(function (d) {
      return "<li><span>" + esc(d[0]) + "</span><b>" + d[1] + '</b><span class="track"><i data-w="' + (d[1] / max * 100).toFixed(0) + '%"></i></span></li>';
    }).join("");
  }

  /* ---------- Apparitions ---------- */
  function revealChart() {
    chart.classList.add("in");
    $$("#topList .track i").forEach(function (i) { i.style.width = i.dataset.w; });
  }
  function setupReveal() {
    const items = $$(".block-head, .floor-wrap, .board, .menu-tools, .chart-card, .dishes");
    if (!("IntersectionObserver" in window) || reduced) {
      items.forEach(function (x) { x.classList.add("in"); });
      revealChart();
      return;
    }
    items.forEach(function (x) { x.classList.add("reveal"); });
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        if (en.target.classList.contains("chart-card")) revealChart();
        io.unobserve(en.target);
      });
    }, { threshold: 0.12 });
    items.forEach(function (x) { io.observe(x); });
  }

  /* ---------- Démarrage ---------- */
  renderFloor();
  renderResas();
  renderBoard();
  renderMenu();
  renderChart(true);
  renderTop();
  setupReveal();
  animateNumber($("#kpiRevenue"), 4860, 1400);
  updateKpis(1200);
})();
