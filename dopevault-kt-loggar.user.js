// ==UserScript==
// @name         DopeVault KT-loggar
// @namespace    dopevault
// @version      1.1.0
// @homepageURL  https://github.com/prelom12/DopeVault#readme
// @downloadURL  https://prelom12.github.io/DopeVault/dopevault-kt-loggar.user.js
// @updateURL    https://prelom12.github.io/DopeVault/dopevault-kt-loggar.user.js
// @description  Loggar treff frå Kongsberg Targets Live og lagar éi importfil per økt til DopeVault
// @match        https://live.kongsbergtargets.com/*
// @run-at       document-start
// @grant        none
// @inject-into  page
// @sandbox      raw
// @noframes
// ==/UserScript==

(function () {
  "use strict";

  /* ---------- Innstillingar ---------- */
  // Ingen personlege data her. Kven du er, vel du i panelet, og valet blir hugsa på eininga.
  // Er det berre éin skyttar som har dukka opp, blir han vald automatisk (kan endrast).
  var KEY = "dopevault-kt-v1", VER = "1.1.0";

  var NativeWS = window.WebSocket;
  if (!NativeWS || NativeWS.__dvkt) return;

  /* ---------- Lagring (localStorage på live.kongsbergtargets.com) ---------- */
  function fresh(keep) {
    keep = keep || {};
    return {v: 1, started: Date.now(), me: keep.me || "", min: !!keep.min, series: [], active: {}, ignore: {}, visuals: keep.visuals || {}, seen: keep.seen || {}};
  }
  function load() {
    try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && Array.isArray(d.series)) return d; } catch (e) {}
    return fresh();
  }
  var D = load(), frames = 0, lastFrame = 0, saveT = 0, note = "", noteT = 0, wl = null;
  function saveNow() {
    clearTimeout(saveT); saveT = 0;
    try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { flash("Klarte ikkje å lagre: " + e.name); }
  }
  function save() { if (!saveT) saveT = setTimeout(saveNow, 400); }
  window.addEventListener("pagehide", saveNow);
  document.addEventListener("visibilitychange", function () { if (document.hidden) saveNow(); else wake(); });

  /* ---------- Avlytting av WebSocket (berre lesing, endrar ingenting) ---------- */
  function HookWS(url, protocols) {
    var ws = protocols === undefined ? new NativeWS(url) : new NativeWS(url, protocols);
    ws.addEventListener("message", function (e) { if (typeof e.data === "string") onFrame(e.data); });
    return ws;
  }
  HookWS.prototype = NativeWS.prototype;
  ["CONNECTING", "OPEN", "CLOSING", "CLOSED"].forEach(function (k) { HookWS[k] = NativeWS[k]; });
  HookWS.__dvkt = 1;
  window.WebSocket = HookWS;

  var RX = /^42(?:\/[^,]*,)?\d*(\[[\s\S]*\])$/;   // socket.io: 4 = melding, 2 = event
  function obj(x) { if (typeof x === "string") { try { return JSON.parse(x); } catch (e) { return null; } } return x; }
  function nn(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }

  function onFrame(str) {
    str.split("\x1e").forEach(function (p) {
      var m = RX.exec(p), a;
      if (!m) return;
      try { a = JSON.parse(m[1]); } catch (e) { return; }
      frames++; lastFrame = Date.now();
      try {
        if (a[0] === "T") onT(obj(a[1]));
        else if (a[0] === "V") onV(obj(a[1]));
      } catch (e) { console.warn("[DopeVault KT]", e); }
    });
    render();
  }

  // Skivegeometri (ringradiar, kaliber m.m.) – trengst for å teikne skiva rett i DopeVault
  function onV(v) {
    if (!v || v.VisualNo == null) return;
    D.visuals[v.VisualNo] = v; save();
  }

  /* ---------- Treff ---------- */
  // "X.4" = 10,4 · "*.9" = 10,9 innertiar · "9.7" = 9,7
  function normShot(s) {
    var tx = nn(s.Text), no = nn(s.No), m = /^([X*]|\d{1,2})(?:[.,](\d))?$/i.exec(tx), v = null;
    if (m) v = (/^[X*]$/i.test(m[1]) ? 10 : +m[1]) + (m[2] ? +m[2] / 10 : 0);
    return {no: no, text: tx, v: v == null ? null : Math.round(v * 10) / 10, inner: tx.charAt(0) === "*",
      x: typeof s.X === "number" ? s.X : null, y: typeof s.Y === "number" ? s.Y : null,
      sighter: !/^\d+$/.test(no), crossed: !!s.Crossed, status: nn(s.Status), sub: s.SubTargetIndex || 0};
  }
  function num(no) { return parseInt(no.replace(/\D/g, ""), 10) || 0; }
  function order(a) { return a.sort(function (p, q) { return (q.sighter - p.sighter) || num(p.no) - num(q.no); }); }
  function near(a, b) { return a == null || b == null ? a === b : Math.abs(a - b) < 0.05; }
  function sig(s) { return s ? s.no + "@" + s.x + "," + s.y : ""; }

  // Er den nye stillinga ei vidareføring av serien vi har? (alle gamle skudd finst att på same stad)
  function fits(cur, shots) {
    if (shots.length < cur.shots.length) return false;
    var by = {};
    shots.forEach(function (s) { by[s.no] = s; });
    return cur.shots.every(function (a) { var b = by[a.no]; return b && near(a.x, b.x) && near(a.y, b.y); });
  }

  function onT(t) {
    if (!t || !Array.isArray(t.Shots)) return;
    var name = nn(t.ShooterName), who = t.ShooterNo ? "#" + t.ShooterNo : name;
    if (!who) return;
    D.seen[who] = {name: name, no: t.ShooterNo || null, club: nn(t.ClubName), cls: nn(t.ClassName), target: t.TargetNo, last: Date.now()};
    if (!D.me && Object.keys(D.seen).length === 1) D.me = who;

    var ak = who + "|" + t.TargetNo + "|" + (t.SeriesGuid || "-");
    var now = +t.timestamp || Date.now(), shots = order(t.Shots.map(normShot));

    // Serie som alt låg på skiva då «Ny økt» vart trykt: hopp over til skiva er nullstilt
    if (D.ignore[ak]) {
      if (shots.length && sig(shots[0]) === D.ignore[ak]) return;
      delete D.ignore[ak];
    }
    var ci = D.active[ak], cur = ci != null ? D.series[ci] : null;
    // Færre skudd, eller eit skudd har flytta seg = skiva er nullstilt. Gammal serie blir verande, ny startar.
    if (cur && !fits(cur, shots)) { cur.closed = true; delete D.active[ak]; cur = null; }
    if (!shots.length) { save(); return; }
    if (!cur) { cur = newSeries(t, who, now); D.series.push(cur); D.active[ak] = D.series.length - 1; }
    merge(cur, shots, t, now);
    save();
  }
  function newSeries(t, who, now) {
    return {id: now.toString(36) + Math.random().toString(36).slice(2, 6), who: who, guid: t.SeriesGuid || "",
      target: t.TargetNo, range: nn(t.RangeName), rangeNo: t.RangeNo, relay: nn(t.RelayName), relayNo: t.RelayNo,
      cls: nn(t.ClassName), club: nn(t.ClubName), comp: !!t.IsCompMode, match: !!t.MatchSeries, first: now, last: now, shots: []};
  }
  function merge(cur, shots, t, now) {
    var old = {};
    cur.shots.forEach(function (s) { old[s.no] = s; });
    shots.forEach(function (s) { s.t = old[s.no] ? old[s.no].t : now; });   // tidspunkt skuddet først vart sett
    cur.shots = shots; cur.last = now;
    cur.name = nn(t.SeriesName); cur.seriesNo = t.SeriesNo; cur.nominal = t.NominalShotCount; cur.sighters = t.OptionalSightersCount || 0;
    cur.total = nn(t.TotalSum); cur.totalInner = nn(t.TotalSumInnerHitValue); cur.sums = t.SeriesSums || []; cur.visual = t.VisualNo;
  }

  /* ---------- Eksport ---------- */
  function pad(n) { return String(n).padStart(2, "0"); }
  function day(ms) { var d = new Date(ms); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function hm(ms) { var d = new Date(ms); return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds()); }
  function mine() { return D.series.filter(function (s) { return s.who === D.me && s.shots.length; }); }
  function exportData() {
    var ser = mine().sort(function (a, b) { return a.first - b.first; }), vis = {};
    ser.forEach(function (s) { if (D.visuals[s.visual]) vis[s.visual] = D.visuals[s.visual]; });
    return {format: "dopevault-kt", v: 1, tool: "DopeVault KT-loggar " + VER, exported: new Date().toISOString(),
      date: day(ser.length ? ser[0].first : Date.now()), shooter: D.seen[D.me] || {name: D.me},
      series: ser.map(function (s) { var c = Object.assign({}, s); delete c.who; delete c.closed; return c; }),
      visuals: vis};
  }
  function ready() {
    saveNow();
    if (!D.me) { flash("Vel skyttar først."); return null; }
    var o = exportData();
    if (!o.series.length) { flash("Ingen treff logga for vald skyttar enno."); return null; }
    return o;
  }
  function download() {
    var o = ready(); if (!o) return;
    var d = new Date(), a = document.createElement("a"), u = URL.createObjectURL(new Blob([JSON.stringify(o)], {type: "application/json"}));
    a.href = u; a.download = "kt-" + day(d) + "-" + pad(d.getHours()) + pad(d.getMinutes()) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 10000);
    flash("Fil laga: " + o.series.length + " serie(r).");
  }
  function copy() {
    var o = ready(); if (!o) return;
    navigator.clipboard.writeText(JSON.stringify(o)).then(function () { flash("Kopiert – lim inn i DopeVault."); }, function () { flash("Kopiering feila – bruk Last ned."); });
  }
  var armT = 0;
  function newSession() {
    if (!armT) { armT = setTimeout(function () { armT = 0; render(); }, 4000); render(); return; }
    clearTimeout(armT); armT = 0;
    var ign = {};
    Object.keys(D.active).forEach(function (k) { var s = D.series[D.active[k]]; if (s && s.shots.length) ign[k] = sig(s.shots[0]); });
    D = fresh(D); D.ignore = ign; saveNow();
    flash("Ny økt starta. Nullstill skiva før du skyt.");
  }

  // Tøm skyttarlista: fjernar alle andre skyttarar og seriane deira. Deg sjølv og dine seriar blir verande.
  var armL = 0;
  function clearList() {
    if (!armL) { armL = setTimeout(function () { armL = 0; render(); }, 4000); render(); return; }
    clearTimeout(armL); armL = 0;
    var keep = [], map = {}, act = {}, seen = {};
    D.series.forEach(function (s, i) { if (D.me && s.who === D.me) { map[i] = keep.length; keep.push(s); } });
    Object.keys(D.active).forEach(function (k) { if (map[D.active[k]] != null) act[k] = map[D.active[k]]; });
    Object.keys(D.ignore).forEach(function (k) { if (!D.me || k.indexOf(D.me + "|") !== 0) delete D.ignore[k]; });
    if (D.me && D.seen[D.me]) seen[D.me] = D.seen[D.me];
    D.series = keep; D.active = act; D.seen = seen; saveNow();
    flash(D.me ? "Lista er tømd. Du er framleis vald." : "Lista er tømd.");
  }

  /* ---------- Skjermlås: hald nettbrettet vaket medan du skyt ---------- */
  function wake() {
    if (!navigator.wakeLock || wl || document.hidden) return;
    navigator.wakeLock.request("screen").then(function (l) { wl = l; l.addEventListener("release", function () { wl = null; render(); }); render(); }, function () {});
  }

  /* ---------- Panel ---------- */
  var host, R, rq = 0;
  var CSS = ":host{all:initial}" +
    ".p{font:13px/1.35 system-ui,-apple-system,sans-serif;color:#e8f5ea;background:rgba(8,13,9,.93);border:1px solid #3fe06f;border-radius:12px;box-shadow:0 0 18px -4px #3fe06f;width:250px}" +
    ".h{display:flex;align-items:center;gap:6px;padding:9px 10px;cursor:pointer;user-select:none}" +
    ".h b{font-weight:800;letter-spacing:.3px}.h b span{color:#3fe06f}" +
    ".h small{font-size:10px;letter-spacing:.15em;color:#a6b9a9}" +
    ".h em{font-style:normal;margin-left:auto;color:#a6b9a9;font-size:11px}" +
    ".h u{text-decoration:none;color:#3fe06f;font-weight:700;width:14px;text-align:center}" +
    "#dot{width:8px;height:8px;border-radius:50%;background:#555;flex:none}" +
    "#dot.on{background:#3fe06f;box-shadow:0 0 8px #3fe06f;animation:pl 1.6s infinite}@keyframes pl{50%{opacity:.35}}" +
    "#b{padding:0 10px 10px}" +
    "select,button{width:100%;box-sizing:border-box;font:inherit;border-radius:8px;padding:10px;margin-top:6px;border:1px solid #35503b;background:#131c15;color:#e8f5ea}" +
    ".r{display:flex;gap:6px}" +
    "button.a{background:#3fe06f;color:#03140a;border-color:#3fe06f;font-weight:700}" +
    "button.w{color:#ff7d66;border-color:#ff7d66}button.arm{background:#ff7d66;border-color:#ff7d66;color:#131c15;font-weight:700}" +
    "#st{margin-top:8px;color:#a6b9a9;font-size:12px}#st b{color:#e8f5ea;font-weight:600}" +
    "#nt{margin-top:6px;color:#3fe06f;font-size:12px}#nt:empty{display:none}";

  function mount() {
    if (host || !document.body) return;
    host = document.createElement("div");
    host.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:2147483647";
    R = host.attachShadow({mode: "open"});
    R.innerHTML = "<style>" + CSS + "</style><div class=p>" +
      "<div class=h id=h><i id=dot></i><b>Dope<span>Vault</span></b><small>KT</small><em id=cnt></em><u id=tg></u></div>" +
      "<div id=b><select id=who></select><div id=st></div>" +
      "<div class=r><button id=dl class=a>Last ned</button><button id=cp>Kopier</button></div>" +
      "<div class=r><button id=tl></button><button id=nw class=w></button></div><div id=nt></div></div></div>";
    document.body.appendChild(host);
    var $ = function (id) { return R.getElementById(id); };
    $("h").onclick = function () { D.min = !D.min; saveNow(); wake(); draw(); };
    $("who").onchange = function () { D.me = this.value; saveNow(); draw(); };
    $("dl").onclick = function () { wake(); download(); };
    $("cp").onclick = function () { wake(); copy(); };
    $("nw").onclick = newSession;
    $("tl").onclick = clearList;
    wake(); draw();
  }
  function flash(t) { note = t; clearTimeout(noteT); noteT = setTimeout(function () { note = ""; render(); }, 4000); render(); }
  function render() { if (!rq) rq = requestAnimationFrame(function () { rq = 0; draw(); }); }

  function draw() {
    if (!host) { mount(); return; }
    var $ = function (id) { return R.getElementById(id); };
    var ser = mine(), n = 0, sum = 0, last = null;
    ser.forEach(function (s) {
      if (!last || s.last > last.last) last = s;
      s.shots.forEach(function (x) { if (!x.sighter && !x.crossed) { n++; sum += x.v || 0; } });
    });
    $("dot").className = Date.now() - lastFrame < 30000 ? "on" : "";
    $("cnt").textContent = ser.length + " ser · " + n + " sk";
    $("tg").textContent = D.min ? "+" : "–";
    $("b").style.display = D.min ? "none" : "";

    var keys = Object.keys(D.seen).sort(function (a, b) { return D.seen[a].name.localeCompare(D.seen[b].name); });
    var k = keys.map(function (x) { return x + D.seen[x].target; }).join() + "|" + D.me, sel = $("who");
    if (sel.dataset.k !== k) {
      sel.dataset.k = k;
      sel.innerHTML = "<option value=''>– vel skyttar (" + keys.length + " sett) –</option>" + keys.map(function (x) {
        var s = D.seen[x];
        return "<option value='" + esc(x) + "'" + (x === D.me ? " selected" : "") + ">" + esc(s.name + (s.no ? " #" + s.no : "") + " · skive " + s.target) + "</option>";
      }).join("");
    }

    var h = "Økt sidan <b>" + day(D.started) + " " + hm(D.started).slice(0, 5) + "</b>";
    if (last) h += "<br>Sist: skive " + esc(last.target) + " · " + esc(last.name || "serie") + " · <b>" + last.shots.length + " sk · " + esc(last.total || "–") + (last.totalInner ? " / " + esc(last.totalInner) : "") + "</b>";
    if (n) h += "<br>Desimalsum: <b>" + (Math.round(sum * 10) / 10).toFixed(1) + "</b>";
    h += "<br>" + (frames ? frames + " meldingar · sist " + hm(lastFrame) : "Ventar på data frå skiva …");
    if (frames && !D.me) h += "<br><b>Vel deg sjølv i lista.</b>";
    h += "<br>Skjerm: " + (wl ? "halden vaken" : navigator.wakeLock ? "kan sovne (trykk på panelet)" : "kan sovne");
    $("st").innerHTML = h;
    var nw = $("nw");
    nw.textContent = armT ? "Trykk igjen" : "Ny økt";
    nw.className = "w" + (armT ? " arm" : "");
    var tl = $("tl");
    tl.textContent = armL ? "Trykk igjen" : "Tøm liste";
    tl.className = armL ? "arm" : "";
    $("nt").textContent = note;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  setInterval(render, 5000);
  window.__dopevaultKT = {data: function () { return D; }, export: exportData};
})();
