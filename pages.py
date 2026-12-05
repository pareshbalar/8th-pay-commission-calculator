# -*- coding: utf-8 -*-
"""Page manifest. One entry per output file; bodies live in content/<lang>/."""

# One script initialises whatever widgets a page happens to contain.
PAGE = '<script src="/page.js"></script>'
CALC_SCRIPT = HIST_SCRIPT = MATRIX_SCRIPT = ARREARS_SCRIPT = SCEN_SCRIPT = PAGE

SITE_SCHEMA = u'''{"@context":"https://schema.org","@graph":[
{"@type":"WebSite","@id":"https://8thpay.pages.dev/#website",
 "url":"https://8thpay.pages.dev/",
 "name":"8th Pay Commission Calculator",
 "description":"Independent 8th Central Pay Commission salary calculator showing the real increase after DA absorption.",
 "inLanguage":["en-IN","hi-IN"]},
{"@type":"Organization","@id":"https://8thpay.pages.dev/#org",
 "name":"8th Pay Commission Calculator","url":"https://8thpay.pages.dev/",
 "description":"Independent informational site. Not affiliated with the Government of India."},
{"@type":"WebApplication","name":"8th Pay Commission Salary Calculator",
 "url":"https://8thpay.pages.dev/",
 "applicationCategory":"FinanceApplication","operatingSystem":"Any",
 "offers":{"@type":"Offer","price":"0","priceCurrency":"INR"},
 "description":"Calculate revised basic pay, gross salary and arrears under the 8th Central Pay Commission at any fitment factor, with the real increase after dearness allowance absorption."},
{"@type":"FAQPage","mainEntity":[
 {"@type":"Question","name":"When will the 8th Pay Commission be implemented?",
  "acceptedAnswer":{"@type":"Answer","text":"No implementation date has been officially announced. The commission was constituted by gazette notification in November 2025 and has roughly 18 months to report, pointing to a submission around mid-2027. Pay would be revised retrospectively from the 1 January 2026 reference date with the difference paid as arrears."}},
 {"@type":"Question","name":"What is the fitment factor and has it been decided?",
  "acceptedAnswer":{"@type":"Answer","text":"The fitment factor is the multiplier applied to existing basic pay to arrive at revised basic pay. It has not been decided. The 7th CPC used 2.57, but most of that absorbed the 125% DA running at the time, making the real increase 14.2%. Because DA on the 8th CPC reference date was only 60%, a much lower factor produces the same real benefit. JPMorgan projects 1.83."}},
 {"@type":"Question","name":"Is a fitment factor of 2.86 realistic?",
  "acceptedAnswer":{"@type":"Answer","text":"Almost certainly not. Because only 1.60 needs to be absorbed to neutralise the current 60% DA, a factor of 2.86 would represent a real increase of roughly 79% - several times larger than any pay commission in Indian history has granted. The figure has no official standing."}},
 {"@type":"Question","name":"How much will I get in arrears?",
  "acceptedAnswer":{"@type":"Answer","text":"Arrears are the monthly difference between revised and current pay multiplied by the months between the 1 January 2026 reference date and actual implementation. JPMorgan assumes revised pay starts November 2027, giving 22 months of arrears."}},
 {"@type":"Question","name":"Does this apply to pensioners?",
  "acceptedAnswer":{"@type":"Answer","text":"Pension is revised using the same fitment factor applied to existing basic pension, so the revised-basic figure is a reasonable proxy for revised basic pension. HRA and transport allowance do not apply."}}
]}]}'''

PAGES = [
 # ----- English ---------------------------------------------------------
 dict(lang="en", slug="index", nav="calculator", out="index.html",
      url="/", alt_en="/", alt_hi="/hi/", priority="1.0",
      title=u"8th Pay Commission Salary Calculator 2026 — New Basic, Gross &amp; Arrears",
      ogtitle=u"8th Pay Commission Salary Calculator 2026",
      desc=u"Calculate your revised 8th Pay Commission salary at any fitment factor. Shows the real increase after DA absorption — the figure other calculators leave out. Updated with JPMorgan's 1.83 projection.",
      scripts=PAGE, schema=SITE_SCHEMA),

 dict(lang="en", slug="fitment-factor", nav="fitment",
      out="8th-pay-commission-fitment-factor.html",
      url="/8th-pay-commission-fitment-factor",
      alt_en="/8th-pay-commission-fitment-factor", alt_hi="/hi/fitment-factor", priority="0.9",
      title=u"8th Pay Commission Fitment Factor 2026 — 1.83 or 2.86? The Real Answer",
      desc=u"The 8th CPC fitment factor explained: why 1.60 of any factor is only DA absorption, why 2.86 implies an impossible 79% real rise, and what each scenario is actually worth.",
      scripts=PAGE),

 dict(lang="en", slug="salary-hike", nav="hike",
      out="8th-pay-commission-salary-hike.html",
      url="/8th-pay-commission-salary-hike",
      alt_en="/8th-pay-commission-salary-hike", priority="0.9",
      title=u"8th Pay Commission Salary Hike — How Much Your Pay Actually Rises",
      desc=u"What the 8th Pay Commission is worth per month in rupees, by pay level, after dearness allowance is absorbed and reset to zero.",
      scripts=CALC_SCRIPT),

 dict(lang="en", slug="arrears", nav="arrears",
      out="8th-pay-commission-arrears.html",
      url="/8th-pay-commission-arrears",
      alt_en="/8th-pay-commission-arrears", alt_hi="/hi/arrears", priority="0.9",
      title=u"8th Pay Commission Arrears Calculator — How Much You Will Get",
      desc=u"Calculate your 8th Pay Commission arrears from the 1 January 2026 reference date. Honest figures at a realistic 1.83 fitment factor, not the inflated 2.86 everyone else uses.",
      scripts=ARREARS_SCRIPT),

 dict(lang="en", slug="pay-matrix", nav="matrix",
      out="8th-pay-commission-pay-matrix.html",
      url="/8th-pay-commission-pay-matrix",
      alt_en="/8th-pay-commission-pay-matrix", alt_hi="/hi/pay-matrix", priority="0.8",
      title=u"8th Pay Commission Pay Matrix 2026 — All Levels, Every Cell",
      desc=u"The projected 8th CPC pay matrix. All 19 levels and 40 increment cells at any fitment factor, alongside the current 7th CPC matrix.",
      scripts=MATRIX_SCRIPT),

 dict(lang="en", slug="da-merger", nav="da",
      out="8th-pay-commission-da-merger.html",
      url="/8th-pay-commission-da-merger",
      alt_en="/8th-pay-commission-da-merger", priority="0.8",
      title=u"8th Pay Commission DA Merger — What Happens to Your 63% DA",
      desc=u"Your dearness allowance is merged into basic pay and reset to zero. What that means for your take-home, and why it makes a high fitment factor unnecessary.",
      scripts=CALC_SCRIPT),

 dict(lang="en", slug="pay-commission-history", nav="history",
      out="pay-commission-history.html",
      url="/pay-commission-history", alt_en="/pay-commission-history", priority="0.8",
      title=u"Every Central Pay Commission Since 1946 — Dates, Fitment Factors, Real Increases",
      desc=u"The complete record of all eight Central Pay Commissions: constitution dates, report dates, fitment factors, DA absorbed, minimum pay and the real increase each one delivered.",
      scripts=HIST_SCRIPT),

 dict(lang="en", slug="about", nav="about", out="about.html",
      url="/about", alt_en="/about", alt_hi="/hi/about", priority="0.5",
      title=u"About This Calculator &amp; Our Methodology",
      desc=u"Who runs this site, how every figure is calculated, which sources we use, and what we will not do."),

 dict(lang="en", slug="disclaimer", nav="", out="disclaimer.html",
      url="/disclaimer", alt_en="/disclaimer", priority="0.3",
      title=u"Disclaimer",
      desc=u"This is an independent, unofficial estimator with no connection to the Government of India or the 8th Central Pay Commission."),

 dict(lang="en", slug="privacy-policy", nav="", out="privacy-policy.html",
      url="/privacy-policy", alt_en="/privacy-policy", priority="0.3",
      title=u"Privacy Policy",
      desc=u"What this site collects, which is almost nothing. No accounts, no tracking cookies, no salary data leaves your browser."),

 # Cloudflare Pages serves this with a real 404 status for unmatched paths.
 # Without it, every nonsense URL returns the homepage at HTTP 200 (a soft 404).
 # index=False keeps it out of the sitemap; noindex keeps it out of the index.
 dict(lang="en", slug="404", nav="", out="404.html",
      url="/404", index=False, canonical=False,
      robots="noindex,follow",
      title=u"Page not found",
      desc=u"That page does not exist on this site."),

 dict(lang="en", slug="pension", nav="pension",
      out="8th-pay-commission-pension.html",
      url="/8th-pay-commission-pension",
      alt_en="/8th-pay-commission-pension", alt_hi="/hi/pension", priority="0.9",
      title=u"8th Pay Commission Pension Calculator — Revised Pension &amp; Arrears",
      desc=u"Calculate your revised pension under the 8th Pay Commission. Shows the real increase after Dearness Relief absorption — the figure the “67% pension hike” headlines leave out.",
      scripts=PAGE),

 # ----- Hindi -----------------------------------------------------------
 dict(lang="hi", slug="index", nav="calculator", out="hi/index.html",
      url="/hi/", alt_en="/", alt_hi="/hi/", priority="0.9",
      title=u"8वां वेतन आयोग कैलकुलेटर 2026 — नया मूल वेतन, सकल वेतन और एरियर",
      ogtitle=u"8वां वेतन आयोग सैलरी कैलकुलेटर 2026",
      desc=u"8वें वेतन आयोग में आपका संशोधित वेतन कितना होगा? किसी भी फिटमेंट फैक्टर पर गणना करें और DA समायोजन के बाद की वास्तविक बढ़ोतरी देखें।",
      scripts=CALC_SCRIPT),

 dict(lang="hi", slug="fitment-factor", nav="fitment", out="hi/fitment-factor.html",
      url="/hi/fitment-factor",
      alt_en="/8th-pay-commission-fitment-factor", alt_hi="/hi/fitment-factor", priority="0.9",
      title=u"8वां वेतन आयोग फिटमेंट फैक्टर — 1.83 या 2.86? असली गणित",
      desc=u"फिटमेंट फैक्टर का 1.60 हिस्सा सिर्फ महंगाई भत्ते का समायोजन है, बढ़ोतरी नहीं। 2.86 का मतलब 79% वास्तविक वृद्धि होगी, जो कभी नहीं हुई।",
      scripts=SCEN_SCRIPT),

 dict(lang="hi", slug="arrears", nav="arrears", out="hi/arrears.html",
      url="/hi/arrears",
      alt_en="/8th-pay-commission-arrears", alt_hi="/hi/arrears", priority="0.9",
      title=u"8वां वेतन आयोग एरियर कैलकुलेटर — आपको कितना बकाया मिलेगा",
      desc=u"1 जनवरी 2026 से अपने 8वें वेतन आयोग के एरियर की गणना करें। 1.83 के वास्तविक फिटमेंट फैक्टर पर ईमानदार आंकड़े।",
      scripts=ARREARS_SCRIPT),

 dict(lang="hi", slug="pay-matrix", nav="matrix", out="hi/pay-matrix.html",
      url="/hi/pay-matrix",
      alt_en="/8th-pay-commission-pay-matrix", alt_hi="/hi/pay-matrix", priority="0.8",
      title=u"8वां वेतन आयोग वेतन मैट्रिक्स — सभी लेवल, हर सेल",
      desc=u"8वें वेतन आयोग का संभावित वेतन मैट्रिक्स। सभी 19 लेवल और 40 इंक्रीमेंट सेल, किसी भी फिटमेंट फैक्टर पर।",
      scripts=MATRIX_SCRIPT),

 dict(lang="hi", slug="about", nav="about", out="hi/about.html",
      url="/hi/about", alt_en="/about", alt_hi="/hi/about", priority="0.5",
      title=u"हमारे बारे में और हमारी गणना पद्धति",
      desc=u"यह वेबसाइट कौन चलाता है, हर आंकड़ा कैसे निकाला जाता है, और हम क्या नहीं करते।"),

 dict(lang="hi", slug="pension", nav="pension", out="hi/pension.html",
      url="/hi/pension",
      alt_en="/8th-pay-commission-pension", alt_hi="/hi/pension", priority="0.9",
      title=u"8वां वेतन आयोग पेंशन कैलकुलेटर — संशोधित पेंशन और एरियर",
      desc=u"8वें वेतन आयोग में आपकी पेंशन कितनी बढ़ेगी? महंगाई राहत समायोजन के बाद की वास्तविक बढ़ोतरी देखें।",
      scripts=PAGE),
]
