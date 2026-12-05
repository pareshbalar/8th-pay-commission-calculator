/* Page behaviour for every page, English and Hindi.
   Each init* is a no-op unless its markup is present, so one file serves all
   pages. Rates and data come from calc.js — never duplicate them here. */
(function () {
  "use strict";
  if (typeof CPC === "undefined") return;

  var $ = CPC.$;
  var HI = document.documentElement.lang === "hi";

  /* --- strings ---------------------------------------------------------- */
  var T = HI ? {
    level:"लेवल", entry:"प्रवेश वेतन",
    factor:"फिटमेंट फैक्टर", tagOk:"मिसाल के भीतर", tagOver:"कोई मिसाल नहीं",
    da:"DA जो पहले से वेतन में है", realWord:"वास्तविक",
    absorption:"समायोजन", raise:"असली बढ़ोतरी",
    up:"की बढ़ोतरी", inBasic:"सिर्फ मूल वेतन में",
    months:"महीने", perMonth:"प्रति माह",
    custom:"आपका अपना परिदृश्य। वास्तविक बढ़ोतरी जानने के लिए 1.60 से भाग दें।",
    copied:"कॉपी हो गया", copy:"ये आंकड़े कॉपी करें",
    within:"मिसाल के भीतर", noprec:"कोई मिसाल नहीं",
    of:"में से", commissions:"वेतन आयोग", levels:"लेवल",
    v1:"7वें वेतन आयोग की 14.2% वास्तविक बढ़ोतरी के अनुरूप। यही यथार्थवादी दायरा है।",
    v2:"7वें वेतन आयोग से ऊपर, लेकिन विश्लेषकों के 25–35% दायरे में। आशावादी, पर असंभव नहीं।",
    v3:"हाल के किसी भी वेतन आयोग से कहीं ऊपर। इसे बहुत आशावादी मानें।",
    v4:"ऐतिहासिक मिसाल से बहुत बाहर। किसी भी भारतीय वेतन आयोग ने इतनी वास्तविक बढ़ोतरी नहीं दी।"
  } : {
    level:"Level", entry:"entry",
    factor:"Fitment factor", tagOk:"Within precedent", tagOver:"No precedent",
    da:"DA already in your salary", realWord:"real",
    absorption:"absorption", raise:"actual raise",
    up:"up", inBasic:"in basic alone",
    months:"months", perMonth:"per month",
    custom:"A custom scenario. Divide by 1.60 to read the real increase.",
    copied:"Copied", copy:"Copy these figures",
    within:"Within precedent", noprec:"No precedent",
    of:"of", commissions:"commissions", levels:"levels",
    v1:"In line with the 14.2% real increase the 7th CPC delivered. This is the realistic zone.",
    v2:"Above 7th CPC precedent but within the 25–35% band analysts discuss. Optimistic but not absurd.",
    v3:"Well beyond any recent pay commission. Treat as very optimistic.",
    v4:"Far outside historical precedent. No Indian pay commission has delivered a real increase anywhere near this."
  };

  function verdictText(f){
    var r = CPC.real(f);
    if (r <= 18) return T.v1;
    if (r <= 30) return T.v2;
    if (r <= 50) return T.v3;
    return T.v4;
  }
  function isOver(f){ return CPC.real(f) > 30; }

  function absorbLabels(f){
    return {factor:T.factor, tagOk:T.tagOk, tagOver:T.tagOver, da:T.da,
            realWord:T.realWord, absorption:T.absorption, raise:T.raise,
            verdict:verdictText(f)};
  }

  /* Localised scenario rationale. Keyed off the factor so calc.js stays the
     single source of truth for which scenarios exist. */
  var WHY_HI = {
    "1.83":"JPMorgan का अनुमान — वही ~14% वास्तविक बढ़ोतरी जो 7वें वेतन आयोग ने दी।",
    "1.92":"20% वास्तविक बढ़ोतरी। 7वें वेतन आयोग से थोड़ा बेहतर।",
    "2.00":"25% वास्तविक बढ़ोतरी — 5वें आयोग के बाद सबसे अच्छी।",
    "2.57":"7वें वेतन आयोग का अपना फैक्टर, आज के बहुत कम DA पर लागू।",
    "2.86":"मीडिया में सबसे ज्यादा दोहराया गया आंकड़ा। इसका मतलब 79% वास्तविक बढ़ोतरी।",
    "3.83":"कर्मचारी संगठनों की मांग।"
  };
  function whyFor(f){
    var hit = null;
    CPC.SCENARIOS.forEach(function(s){ if (Math.abs(s.f - f) < 0.005) hit = s; });
    if (!hit) return T.custom;
    return HI ? (WHY_HI[hit.f.toFixed(2)] || hit.why) : hit.why;
  }

  function levelLabel(l){
    return T.level + " " + l.id + " — " + T.entry + " ₹" + l.entry.toLocaleString("en-IN");
  }
  function fillLevels(sel, preselect){
    if (!sel) return;
    CPC.LEVELS.forEach(function(l){
      var o = document.createElement("option");
      o.value = l.id; o.textContent = levelLabel(l);
      sel.appendChild(o);
    });
    if (preselect) sel.value = preselect;
  }
  function fillBasic(levelSel, basicSel, keep){
    var cells = CPC.cellsFor(levelSel.value);
    basicSel.innerHTML = "";
    cells.forEach(function(c){
      var o = document.createElement("option");
      o.value = c; o.textContent = "₹" + c.toLocaleString("en-IN");
      basicSel.appendChild(o);
    });
    if (keep && cells.indexOf(keep) > -1) basicSel.value = keep;
  }
  function monthsTo(val){
    var v = val.split("-");
    return (parseInt(v[0],10) - 2026) * 12 + (parseInt(v[1],10) - 1);
  }

  /* --- full salary calculator ------------------------------------------- */
  function initCalc(){
    var elFF = $("ff"), elLevel = $("level"), elBasic = $("basic"),
        elCity = $("city"), elImpl = $("impl");
    if (!elFF || !elLevel || !elBasic) return;

    fillLevels(elLevel, "6");
    fillBasic(elLevel, elBasic);
    var last = null;

    function calc(){
      var f = parseFloat(elFF.value);
      var basic = parseFloat(elBasic.value) || 0;
      var hra = elCity ? parseFloat(elCity.value)/100 : 0.20;
      var o = CPC.compute(basic, elLevel.value, hra, f);
      var months = elImpl ? monthsTo(elImpl.value) : CPC.ARREARS.months;

      CPC.absorb($("absorbBox"), f, absorbLabels(f));

      if ($("ffVal"))  $("ffVal").textContent = f.toFixed(2);
      if ($("ffNote")) $("ffNote").textContent = whyFor(f);
      if ($("matrixFF")) $("matrixFF").textContent = f.toFixed(2);

      if ($("newBasic")) $("newBasic").textContent = CPC.rupee(o.nb);
      if ($("basicDelta")) $("basicDelta").textContent = basic
        ? T.up + " " + CPC.rupee(o.nb - basic) + " (" +
          ((o.nb - basic)/basic*100).toFixed(0) + "%) " + T.inBasic : "";

      var set = function(id, v){ var e = $(id); if (e) e.textContent = CPC.rupee(v); };
      set("o_cb", o.basic); set("o_cda", o.cda); set("o_chra", o.chra);
      set("o_cta", o.cta);  set("o_cgross", o.cgross);
      set("o_nb", o.nb);    set("o_nhra", o.nhra); set("o_nta", o.nta);
      set("o_ngross", o.ngross);

      if ($("o_arr")) $("o_arr").textContent = CPC.rupee(Math.max(0, o.diff * months));
      if ($("arrMonths")) $("arrMonths").textContent =
        months + " " + T.months + " × " + CPC.rupee(o.diff) + " " + T.perMonth;

      last = {f:f, o:o, months:months};
    }

    elLevel.addEventListener("change", function(){ fillBasic(elLevel, elBasic); calc(); });
    [elBasic, elCity, elImpl].forEach(function(el){ if (el) el.addEventListener("change", calc); });
    elFF.addEventListener("input", calc);
    CPC.buildChips($("chips"), elFF, calc);

    if ($("resetBtn")) $("resetBtn").addEventListener("click", function(){
      elLevel.value = "6"; fillBasic(elLevel, elBasic);
      if (elCity) elCity.value = "20";
      if (elImpl) elImpl.value = "2027-11";
      elFF.value = "1.83"; elFF.dispatchEvent(new Event("input"));
    });

    if ($("shareBtn")) $("shareBtn").addEventListener("click", function(){
      if (!last) return;
      var btn = this;
      var t = (HI ? "8वां वेतन आयोग अनुमान" : "8th Pay Commission estimate") + "\n" +
        T.factor + " " + last.f.toFixed(2) +
        " (" + T.realWord + " +" + CPC.real(last.f).toFixed(1) + "%)\n" +
        CPC.rupee(last.o.basic) + " → " + CPC.rupee(last.o.nb) + "\n" +
        CPC.rupee(last.o.cgross) + " → " + CPC.rupee(last.o.ngross) + "\n" +
        CPC.rupee(Math.max(0, last.o.diff * last.months)) + " / " + last.months + " " + T.months + "\n" +
        "8thpay.pages.dev";
      navigator.clipboard.writeText(t).then(function(){
        btn.textContent = T.copied;
        setTimeout(function(){ btn.textContent = T.copy; }, 1800);
      });
    });

    calc();
  }

  /* --- scenario comparison table ---------------------------------------- */
  function initScenarios(){
    var tb = $("scenTable");
    if (!tb) return;
    CPC.SCENARIOS.forEach(function(s){
      var r = CPC.real(s.f), over = isOver(s.f);
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="lead num">' + s.f.toFixed(2) + '</td>' +
        '<td class="num">' + CPC.rupee(Math.ceil(18000 * s.f / 100) * 100) + '</td>' +
        '<td class="num">+' + r.toFixed(1) + '%</td>' +
        '<td><span class="badge ' + (over ? 'soon' : 'done') + '">' +
          (over ? T.noprec : T.within) + '</span></td>' +
        '<td class="why">' + whyFor(s.f) + '</td>';
      tb.appendChild(tr);
    });
  }

  /* --- pay commission history ------------------------------------------- */
  var NOTE_HI = {
    "1st":"आजादी के बाद पहली एकीकृत केंद्रीय वेतन संरचना बनाई।",
    "2nd":"आवश्यकता-आधारित न्यूनतम वेतन का सिद्धांत पेश किया।",
    "3rd":"वेतन को जीवन-यापन लागत से स्पष्ट रूप से जोड़ने वाला पहला आयोग।",
    "4th":"चलती वेतनमान प्रणाली बनाई, जो दो दशक चली।",
    "5th":"रिकॉर्ड का सबसे उदार आयोग; न्यूनतम वेतन 3.4 गुना बढ़ा।",
    "6th":"वेतनमान की जगह पे बैंड और ग्रेड पे लाया।",
    "7th":"पे बैंड की जगह वेतन मैट्रिक्स लाया, जो आज भी लागू है।",
    "8th":"विचारार्थ विषय मंजूर। कोई फिटमेंट फैक्टर घोषित नहीं।"
  };
  function initHistory(){
    var tbl = $("histTable");
    if (!tbl) return;
    var tb = tbl.tBodies[0];
    CPC.HISTORY.forEach(function(h){
      var rh = CPC.realHist(h), current = h.cpc === "8th";
      var tr = document.createElement("tr");
      if (current) tr.className = "hi";
      tr.innerHTML =
        '<td class="lead">' + h.cpc + ' CPC' +
          (current ? ' <span class="badge soon">' + (HI ? "वर्तमान" : "Current") + '</span>' : '') +
          '<small>' + h.constituted + ' → ' + h.report + '</small></td>' +
        '<td class="num">' + h.effective + '</td>' +
        '<td class="num">' + (h.da == null ? '—' : (h.da*100).toFixed(0) + '%') + '</td>' +
        '<td class="num">' + (h.f == null ? '—' : h.f.toFixed(2)) + '</td>' +
        '<td class="num">' + (rh == null ? '—' : '+' + rh.toFixed(1) + '%') + '</td>' +
        '<td class="num">' + (h.min == null ? '—' : CPC.rupee(h.min)) + '</td>' +
        '<td class="note">' + (HI ? (NOTE_HI[h.cpc] || h.note) : h.note) + '</td>';
      tb.appendChild(tr);
    });
    CPC.filterTable($("histFilter"), tbl, $("histCount"), $("histEmpty"),
      function(n, total){ return n + " " + T.of + " " + total + " " + T.commissions; });
  }

  /* --- projected pay matrix --------------------------------------------- */
  function initMatrix(){
    var tb = $("matrixBody");
    if (!tb) return;
    var elFF = $("mFF");

    function draw(){
      var f = elFF ? parseFloat(elFF.value) : 1.83;
      if ($("mFFVal")) $("mFFVal").textContent = f.toFixed(2);
      if ($("matrixFF")) $("matrixFF").textContent = f.toFixed(2);
      CPC.absorb($("absorbBox"), f, absorbLabels(f));
      tb.innerHTML = "";
      CPC.LEVELS.forEach(function(l){
        var nb = Math.ceil(l.entry * f / 100) * 100;
        var tr = document.createElement("tr");
        tr.innerHTML =
          '<td class="lead">' + T.level + ' ' + l.id + '</td>' +
          '<td class="num">' + CPC.rupee(l.entry) + '</td>' +
          '<td class="num">' + CPC.rupee(nb) + '</td>' +
          '<td class="num">+' + CPC.rupee(nb - l.entry) + '</td>' +
          '<td class="num">' + CPC.cellsFor(l.id).length + '</td>';
        tb.appendChild(tr);
      });
      if ($("mCount")) $("mCount").textContent =
        CPC.LEVELS.length + " " + T.levels;
    }
    if (elFF) elFF.addEventListener("input", draw);
    CPC.buildChips($("chips"), elFF, draw);
    draw();
    CPC.filterTable($("mFilter"), $("matrixTable"), $("mCount"), $("mEmpty"),
      function(n, total){ return n + " " + T.of + " " + total + " " + T.levels; });
  }

  /* --- standalone arrears calculator ------------------------------------ */
  function initArrears(){
    var elFF = $("aFF"), elLevel = $("aLevel"), elBasic = $("aBasic"),
        elCity = $("aCity"), elImpl = $("aImpl");
    if (!elFF || !elLevel) return;

    fillLevels(elLevel, "6");
    fillBasic(elLevel, elBasic);

    function draw(){
      var f = parseFloat(elFF.value);
      var basic = parseFloat(elBasic.value) || 0;
      var hra = elCity ? parseFloat(elCity.value)/100 : 0.20;
      var o = CPC.compute(basic, elLevel.value, hra, f);
      var months = monthsTo(elImpl.value);
      var total = Math.max(0, o.diff * months);

      CPC.absorb($("absorbBox"), f, absorbLabels(f));
      if ($("aFFVal")) $("aFFVal").textContent = f.toFixed(2);
      if ($("aNote"))  $("aNote").textContent = whyFor(f);
      $("aTotal").textContent = CPC.rupee(total);
      $("aPerMonth").textContent = CPC.rupee(o.diff);
      $("aMonths").textContent = months;
      if ($("aGrossNow")) $("aGrossNow").textContent = CPC.rupee(o.cgross);
      if ($("aGrossNew")) $("aGrossNew").textContent = CPC.rupee(o.ngross);

      /* Honest comparison: what the inflated figure would wrongly promise. */
      if ($("aInflated")) {
        var o86 = CPC.compute(basic, elLevel.value, hra, 2.86);
        $("aInflated").textContent = CPC.rupee(Math.max(0, o86.diff * months));
      }
    }

    elLevel.addEventListener("change", function(){ fillBasic(elLevel, elBasic); draw(); });
    [elBasic, elCity, elImpl].forEach(function(el){ if (el) el.addEventListener("change", draw); });
    elFF.addEventListener("input", draw);
    CPC.buildChips($("chips"), elFF, draw);
    draw();
  }

  /* --- pension calculator ------------------------------------------------ */
  function initPension(){
    var elFF = $("pFF"), elBasic = $("pBasic"), elImpl = $("pImpl");
    if (!elFF || !elBasic) return;

    function draw(){
      var f = parseFloat(elFF.value);
      var basic = parseFloat(elBasic.value) || 0;
      var o = CPC.pension(basic, f);
      var months = elImpl ? monthsTo(elImpl.value) : CPC.ARREARS.months;

      CPC.absorb($("absorbBox"), f, absorbLabels(f));
      if ($("pFFVal")) $("pFFVal").textContent = f.toFixed(2);
      if ($("pNote"))  $("pNote").textContent = whyFor(f);

      var set = function(id, v){ var e = $(id); if (e) e.textContent = CPC.rupee(v); };
      set("p_cb", o.basic); set("p_cdr", o.cdr); set("p_ctot", o.ctot);
      set("p_nb", o.nb);    set("p_ntot", o.ntot);
      set("p_new", o.nb);

      /* What the pensioner actually feels: revised total against today's
         total, which already includes 63% DR — not against bare basic. */
      if ($("p_delta")) {
        var pct = o.ctot ? (o.diff / o.ctot * 100) : 0;
        $("p_delta").textContent = (pct >= 0 ? "+" : "") + pct.toFixed(1) + "% " +
          (HI ? "आज के कुल पेंशन पर" : "on what you receive today");
      }
      if ($("p_arr")) $("p_arr").textContent = CPC.rupee(Math.max(0, o.diff * months));
      if ($("p_arrNote")) $("p_arrNote").textContent =
        months + " " + T.months + " × " + CPC.rupee(o.diff) + " " + T.perMonth;

      /* Projected minimum pension at this factor. */
      if ($("p_min")) $("p_min").textContent =
        CPC.rupee(Math.ceil(CPC.PENSION.MIN * f / 100) * 100);
    }

    elBasic.addEventListener("input", draw);
    if (elImpl) elImpl.addEventListener("change", draw);
    elFF.addEventListener("input", draw);
    CPC.buildChips($("chips"), elFF, draw);
    draw();
  }

  initCalc();
  initPension();
  initScenarios();
  initHistory();
  initMatrix();
  initArrears();
})();
