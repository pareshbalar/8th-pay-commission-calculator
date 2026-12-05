/* Shared 8th CPC calculation logic and data.
   SINGLE SOURCE OF TRUTH — change rates, scenarios and history HERE, never per page.
   Used by every page, English and Hindi. */
var CPC = (function () {
  "use strict";

  /* === rates — review whenever anything is announced ====================== */
  var DA    = 0.63;   // current DA, w.e.f. 1 Jul 2026. Next revision due 1 Jan 2027.
  var MERGE = 1.60;   // 1 + DA of 60% on the 1 Jan 2026 reference date
  var CELLS = 40;     // increment cells per pay level
  var FIXED = ["17", "18"];

  /* Arrears assumptions. JPMorgan's published basis, Dec 2026. */
  var ARREARS = {
    fromLabel:  "1 Jan 2026",
    payStart:   "Nov 2027",
    months:     22              // Jan 2026 – Oct 2027
  };

  var LEVELS = [
    {id:"1",entry:18000},{id:"2",entry:19900},{id:"3",entry:21700},
    {id:"4",entry:25500},{id:"5",entry:29200},{id:"6",entry:35400},
    {id:"7",entry:44900},{id:"8",entry:47600},{id:"9",entry:53100},
    {id:"10",entry:56100},{id:"11",entry:67700},{id:"12",entry:78800},
    {id:"13",entry:123100},{id:"13A",entry:131100},{id:"14",entry:144200},
    {id:"15",entry:182200},{id:"16",entry:205400},{id:"17",entry:225000},
    {id:"18",entry:250000}
  ];

  var SCENARIOS = [
    {f:1.83,why:"JPMorgan's projection — the same ~14% real rise the 7th CPC gave."},
    {f:1.92,why:"A 20% real rise. Modestly better than the 7th CPC."},
    {f:2.00,why:"A 25% real rise — better than any commission since the 5th."},
    {f:2.57,why:"The 7th CPC's own factor, applied to today's much lower DA."},
    {f:2.86,why:"The figure most repeated in the media. Implies a 79% real rise."},
    {f:3.83,why:"The staff-side union demand."}
  ];

  /* === pay commission history ============================================
     Verified against published CPC reports. Where the pay structure of the
     day makes a single fitment factor meaningless (1st–5th CPC predate the
     pay-band and matrix systems), the field is null and renders as "—".
     We do not invent a number to fill a column. */
  var HISTORY = [
    {cpc:"1st",  constituted:"May 1946", report:"May 1947", effective:"1947",
     da:null, f:null, min:55,
     note:"Set the first unified central pay structure after Independence."},
    {cpc:"2nd",  constituted:"Aug 1957", report:"Aug 1959", effective:"1959",
     da:null, f:null, min:80,
     note:"Introduced the principle of a need-based minimum wage."},
    {cpc:"3rd",  constituted:"Apr 1970", report:"Mar 1973", effective:"1 Jan 1973",
     da:null, f:null, min:185,
     note:"First commission to link pay explicitly to the cost of living."},
    {cpc:"4th",  constituted:"Jun 1983", report:"1986",     effective:"1 Jan 1986",
     da:null, f:null, min:750,
     note:"Created the running pay-scale system that lasted two decades."},
    {cpc:"5th",  constituted:"Apr 1994", report:"Jan 1997", effective:"1 Jan 1996",
     da:1.48, f:null, min:2550,
     note:"The most generous commission on record; minimum pay rose 3.4×."},
    {cpc:"6th",  constituted:"Oct 2006", report:"Mar 2008", effective:"1 Jan 2006",
     da:0.74, f:1.86, min:7000,
     note:"Replaced pay scales with pay bands plus grade pay."},
    {cpc:"7th",  constituted:"Feb 2014", report:"Nov 2015", effective:"1 Jan 2016",
     da:1.25, f:2.57, min:18000,
     note:"Replaced pay bands with the pay matrix still in use today."},
    {cpc:"8th",  constituted:"Nov 2025", report:"expected 2027", effective:"1 Jan 2026 (expected)",
     da:0.60, f:null, min:null,
     note:"Terms of Reference approved. No fitment factor announced."}
  ];

  /* === helpers =========================================================== */
  function $(id){ return document.getElementById(id); }

  function rupee(n){
    n = Math.round(n);
    var s = String(Math.abs(n)), last3 = s.slice(-3), rest = s.slice(0, -3);
    var out = rest ? rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3 : last3;
    return (n < 0 ? "-₹" : "₹") + out;
  }

  function tpta(levelId){
    var n = parseFloat(levelId);
    if (n >= 9) return 7200;
    if (n >= 3) return 3600;
    return 1350;
  }

  function entryOf(levelId){
    for (var i = 0; i < LEVELS.length; i++)
      if (LEVELS[i].id === levelId) return LEVELS[i].entry;
    return 0;
  }

  function cellsFor(levelId){
    var base = entryOf(levelId);
    if (!base) return [];
    if (FIXED.indexOf(levelId) > -1) return [base];
    var out = [], v = base;
    for (var i = 0; i < CELLS; i++){ out.push(v); v = Math.ceil(v * 1.03 / 100) * 100; }
    return out;
  }

  /* The real increase: the part of the factor that is NOT just DA absorption */
  function real(f){ return (f / MERGE - 1) * 100; }

  /* Historical real increase, against that commission's own DA base */
  function realHist(row){
    if (row.f == null || row.da == null) return null;
    return (row.f / (1 + row.da) - 1) * 100;
  }

  function verdict(f){
    var r = real(f);
    if (r <= 18) return {t:"In line with the 14.2% real increase the 7th CPC delivered. This is the realistic zone.", w:false};
    if (r <= 30) return {t:"Above 7th CPC precedent but within the 25–35% band analysts discuss. Optimistic but not absurd.", w:false};
    if (r <= 50) return {t:"Well beyond any recent pay commission. Treat as very optimistic.", w:true};
    return {t:"Far outside historical precedent. No Indian pay commission has delivered a real increase anywhere near this.", w:true};
  }

  function compute(basic, levelId, hraRate, f){
    var ta = tpta(levelId);
    var cda = basic * DA, chra = basic * hraRate, cta = ta * (1 + DA);
    var cgross = basic + cda + chra + cta;
    var nb = Math.ceil(basic * f / 100) * 100;
    var nhra = nb * hraRate;
    var ngross = nb + nhra + ta;          // DA resets to 0, so no DA on TA
    return {basic:basic, cda:cda, chra:chra, cta:cta, cgross:cgross,
            nb:nb, nhra:nhra, nta:ta, ngross:ngross, diff:ngross - cgross};
  }

  /* === pension ============================================================
     Pensioners are a cleaner case than employees: no HRA, no transport
     allowance. Total = basic pension + Dearness Relief, and DR tracks DA
     exactly (both 63% w.e.f. 1 Jul 2026). So the absorption argument shows up
     undiluted — the whole increase is the factor against the DR already paid. */
  var PENSION = {
    MIN: 9000,          // 7th CPC minimum basic pension
    SELF_RATE: 0.50,    // pension = 50% of last drawn basic pay
    FAMILY_RATE: 0.30   // family pension = 30%, same ₹9,000 floor
  };

  function pension(basicPension, f){
    var cdr  = basicPension * DA;          // Dearness Relief, mirrors DA
    var ctot = basicPension + cdr;
    var nb   = Math.ceil(basicPension * f / 100) * 100;
    return {
      basic: basicPension, cdr: cdr, ctot: ctot,
      nb: nb, ndr: 0, ntot: nb,            // DR resets to zero on revision
      diff: nb - ctot
    };
  }

  /* === the signature: absorption bar ======================================
     Renders a factor split into DA already in the salary vs. an actual raise.
     Host element needs .absorb with [data-absorb]. */
  function absorb(el, f, labels){
    if (!el) return;
    var L = labels || {};
    var r   = real(f);
    var over = r > 30;
    var absPct = Math.max(12, Math.min(88, (MERGE / f) * 100));

    el.classList.toggle("over", over);
    el.innerHTML =
      '<div class="absorb-head">' +
        '<div class="f">' + (L.factor || "Fitment factor") + '<b>' + f.toFixed(2) + '</b></div>' +
        '<div class="tag">' + (over ? (L.tagOver || "No precedent") : (L.tagOk || "Within precedent")) + '</div>' +
      '</div>' +
      '<div class="absorb-bar" role="img" aria-label="' +
          (L.aria || "Of this factor, " + MERGE.toFixed(2) + " is dearness allowance already in your salary; the rest is a real increase of ") +
          r.toFixed(1) + '%">' +
        '<div class="seg da" style="flex:0 0 ' + absPct.toFixed(1) + '%"><span>' +
           MERGE.toFixed(2) + ' — ' + (L.da || "DA already in your salary") + '</span></div>' +
        /* Percentage only. The descriptive word lives in the foot row below,
           and repeating it here truncates once translated. */
        '<div class="seg real" style="flex:1 1 auto"><span>+' + r.toFixed(1) + '%</span></div>' +
      '</div>' +
      '<div class="absorb-foot"><span>' + (absPct).toFixed(0) + '% ' + (L.absorption || "absorption") +
        '</span><span>' + (100 - absPct).toFixed(0) + '% ' + (L.raise || "actual raise") + '</span></div>' +
      '<p class="absorb-note">' + (L.verdict || verdict(f).t) + '</p>';
  }

  /* === UI builders ======================================================== */
  function fillLevels(sel, preselect){
    if (!sel) return;
    LEVELS.forEach(function(l){
      var o = document.createElement("option");
      o.value = l.id;
      o.textContent = "Level " + l.id + " — entry ₹" + l.entry.toLocaleString("en-IN");
      sel.appendChild(o);
    });
    if (preselect) sel.value = preselect;
  }

  function buildChips(box, rangeEl, onChange){
    if (!box || !rangeEl) return;
    SCENARIOS.forEach(function(s){
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.dataset.f = s.f;
      b.textContent = s.f.toFixed(2);
      b.title = s.why;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function(){ rangeEl.value = s.f; onChange(); });
      box.appendChild(b);
    });
    rangeEl.addEventListener("input", function(){
      var f = parseFloat(rangeEl.value);
      Array.prototype.forEach.call(box.querySelectorAll(".chip"), function(c){
        c.setAttribute("aria-pressed", String(Math.abs(parseFloat(c.dataset.f) - f) < 0.005));
      });
    });
    rangeEl.dispatchEvent(new Event("input"));
  }

  /* Filter any .data table by free text. Shows a count and an empty state. */
  function filterTable(input, table, countEl, emptyEl, labelFn){
    if (!input || !table) return;
    var rows = Array.prototype.slice.call(table.tBodies[0].rows);
    function apply(){
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      rows.forEach(function(tr){
        var hit = !q || tr.textContent.toLowerCase().indexOf(q) > -1;
        tr.hidden = !hit;
        if (hit) shown++;
      });
      if (countEl) countEl.textContent = labelFn ? labelFn(shown, rows.length) : (shown + " / " + rows.length);
      if (emptyEl) emptyEl.hidden = shown > 0;
    }
    input.addEventListener("input", apply);
    apply();
  }

  return {
    DA:DA, MERGE:MERGE, CELLS:CELLS, LEVELS:LEVELS, SCENARIOS:SCENARIOS,
    HISTORY:HISTORY, ARREARS:ARREARS, PENSION:PENSION, pension:pension,
    $:$, rupee:rupee, tpta:tpta, entryOf:entryOf, cellsFor:cellsFor,
    real:real, realHist:realHist, verdict:verdict, compute:compute,
    absorb:absorb, fillLevels:fillLevels, buildChips:buildChips, filterTable:filterTable
  };
})();
