#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Static site generator for the 8th Pay Commission calculator.

Why this exists: the site is now 12 pages across two languages sharing one
masthead, nav, ticker and footer. Hand-copying that chrome into every file
means a single nav change becomes a 12-file edit, and the Hindi and English
trees drift apart. Everything shared lives here; each page supplies only its
own body.

Run:  python build.py
Out:  plain static .html at the repo root — nothing to deploy but the files.
"""

import os, io, re, sys

ROOT   = os.path.dirname(os.path.abspath(__file__))
CONTENT= os.path.join(ROOT, "content")
HOST   = "https://8thpay.pages.dev"
REVIEWED_EN = "5 December 2026"
REVIEWED_HI = "5 दिसंबर 2026"

# --------------------------------------------------------------------------
# Shared chrome, defined once per language
# --------------------------------------------------------------------------

STRINGS = {
 "en": {
  "independent": "Independent informational site. Not affiliated with the Government of India.",
  "brand":       "8th Pay Commission Calculator",
  "tagline":     "Revised pay, arrears and the real increase",
  "official_cta":"8th Central Pay Commission",
  "official_url":"https://8cpc.gov.in",
  "latest":      "Latest",
  "ticker":      ('JPMorgan projects a fitment factor of <strong>1.83</strong>, derived as '
                  '(1 + 0.60) × 1.14 — the same real increase the 7th CPC delivered. '
                  'No official figure has been announced.'),
  "foot_about":  ("An independent estimator for Central Government employees and pensioners. "
                  "We show the real increase after DA absorption, not just the headline multiple."),
  "foot_guides": "Calculators &amp; guides",
  "foot_official":"Official portals",
  "foot_site":   "About this site",
  "reviewed":    "Reviewed " + REVIEWED_EN,
  "meta":        "Current DA 63% · HRA 30/20/10",
  "otherlang":   ("हिन्दी में देखें", "/hi/", "hi"),
  "disclaimer":  ('<b>Disclaimer.</b> This is an independent, unofficial estimator with no connection to '
                  'the Government of India, the Ministry of Finance or the 8th Central Pay Commission. '
                  'The commission has not announced a fitment factor, pay matrix, allowance structure or '
                  'implementation date. Every figure here is a projection based on scenarios under public '
                  'discussion, and must not be relied upon for financial decisions. For authoritative '
                  'information refer only to the commission\'s own site, '
                  '<a href="https://8cpc.gov.in" rel="external noopener" target="_blank">8cpc.gov.in</a>, '
                  'and to official gazette notifications.'),
  "copyright":   "© 2026 8th Pay Commission Calculator",
 },
 "hi": {
  "independent": "स्वतंत्र सूचनात्मक वेबसाइट। भारत सरकार से संबद्ध नहीं।",
  "brand":       "8वां वेतन आयोग कैलकुलेटर",
  "tagline":     "संशोधित वेतन, एरियर और वास्तविक बढ़ोतरी",
  "official_cta":"8वां केंद्रीय वेतन आयोग",
  "official_url":"https://8cpc.gov.in",
  "latest":      "ताज़ा",
  "ticker":      ('JPMorgan ने <strong>1.83</strong> फिटमेंट फैक्टर का अनुमान लगाया है — गणना (1 + 0.60) × 1.14। '
                  'यह वही वास्तविक बढ़ोतरी है जो 7वें वेतन आयोग ने दी थी। कोई आधिकारिक आंकड़ा घोषित नहीं हुआ है।'),
  "foot_about":  ("केंद्र सरकार के कर्मचारियों और पेंशनभोगियों के लिए एक स्वतंत्र अनुमान उपकरण। "
                  "हम सिर्फ फिटमेंट फैक्टर नहीं, बल्कि DA समायोजन के बाद की वास्तविक बढ़ोतरी दिखाते हैं।"),
  "foot_guides": "कैलकुलेटर और गाइड",
  "foot_official":"आधिकारिक पोर्टल",
  "foot_site":   "इस वेबसाइट के बारे में",
  "reviewed":    "अद्यतन " + REVIEWED_HI,
  "meta":        "वर्तमान DA 63% · HRA 30/20/10",
  "otherlang":   ("View in English", "/", "en"),
  "disclaimer":  ('<b>अस्वीकरण।</b> यह एक स्वतंत्र, गैर-सरकारी अनुमान उपकरण है। इसका भारत सरकार, वित्त मंत्रालय '
                  'या 8वें केंद्रीय वेतन आयोग से कोई संबंध नहीं है। आयोग ने अभी तक कोई फिटमेंट फैक्टर, वेतन '
                  'मैट्रिक्स, भत्ता संरचना या लागू होने की तारीख घोषित नहीं की है। यहां दिया गया हर आंकड़ा '
                  'सार्वजनिक चर्चा में मौजूद परिदृश्यों पर आधारित अनुमान है और इसे वित्तीय निर्णयों का आधार '
                  'न बनाएं। आधिकारिक जानकारी के लिए केवल आयोग की अपनी वेबसाइट '
                  '<a href="https://8cpc.gov.in" rel="external noopener" target="_blank">8cpc.gov.in</a> '
                  'और राजपत्र अधिसूचनाएं देखें।'),
  "copyright":   "© 2026 8वां वेतन आयोग कैलकुलेटर",
 },
}

NAV = {
 "en": [
   ("calculator", "/",                                  "Calculator"),
   ("fitment",    "/8th-pay-commission-fitment-factor", "Fitment factor"),
   ("hike",       "/8th-pay-commission-salary-hike",    "Salary hike"),
   ("arrears",    "/8th-pay-commission-arrears",        "Arrears"),
   ("pension",    "/8th-pay-commission-pension",        "Pension"),
   ("matrix",     "/8th-pay-commission-pay-matrix",     "Pay matrix"),
   ("da",         "/8th-pay-commission-da-merger",      "DA merger"),
   ("history",    "/pay-commission-history",            "History"),
   ("about",      "/about",                             "About"),
 ],
 "hi": [
   ("calculator", "/hi/",                "कैलकुलेटर"),
   ("fitment",    "/hi/fitment-factor",  "फिटमेंट फैक्टर"),
   ("arrears",    "/hi/arrears",         "एरियर"),
   ("pension",    "/hi/pension",         "पेंशन"),
   ("matrix",     "/hi/pay-matrix",      "वेतन मैट्रिक्स"),
   ("about",      "/hi/about",           "हमारे बारे में"),
 ],
}

FOOT_GUIDES = {
 "en": [("/", "Salary calculator"),
        ("/8th-pay-commission-fitment-factor", "Fitment factor"),
        ("/8th-pay-commission-salary-hike", "Salary hike"),
        ("/8th-pay-commission-arrears", "Arrears"),
        ("/8th-pay-commission-pension", "Pension calculator"),
        ("/8th-pay-commission-pay-matrix", "Pay matrix"),
        ("/8th-pay-commission-da-merger", "DA merger"),
        ("/pay-commission-history", "Pay commission history")],
 "hi": [("/hi/", "वेतन कैलकुलेटर"),
        ("/hi/fitment-factor", "फिटमेंट फैक्टर"),
        ("/hi/arrears", "एरियर कैलकुलेटर"),
        ("/hi/pension", "पेंशन कैलकुलेटर"),
        ("/hi/pay-matrix", "वेतन मैट्रिक्स")],
}

FOOT_SITE = {
 "en": [("/about", "About &amp; methodology"),
        ("/disclaimer", "Disclaimer"),
        ("/privacy-policy", "Privacy policy"),
        ("/sitemap.xml", "XML sitemap")],
 "hi": [("/hi/about", "हमारे बारे में"),
        ("/disclaimer", "अस्वीकरण"),
        ("/privacy-policy", "गोपनीयता नीति"),
        ("/sitemap.xml", "XML साइटमैप")],
}

# Outbound official sources — identical in both trees, labels localised.
OFFICIAL = {
 "en": [("https://8cpc.gov.in", "8th Central Pay Commission"),
        ("https://doe.gov.in", "Department of Expenditure"),
        ("https://finmin.gov.in", "Ministry of Finance"),
        ("https://egazette.gov.in", "Gazette of India"),
        ("https://pib.gov.in", "Press Information Bureau"),
        ("https://dopt.gov.in", "Personnel &amp; Training"),
        ("https://pensionersportal.gov.in", "Pensioners' Portal")],
 "hi": [("https://8cpc.gov.in", "8वां केंद्रीय वेतन आयोग"),
        ("https://doe.gov.in", "व्यय विभाग"),
        ("https://finmin.gov.in", "वित्त मंत्रालय"),
        ("https://egazette.gov.in", "भारत का राजपत्र"),
        ("https://pib.gov.in", "पत्र सूचना कार्यालय"),
        ("https://dopt.gov.in", "कार्मिक एवं प्रशिक्षण विभाग"),
        ("https://pensionersportal.gov.in", "पेंशनभोगी पोर्टल")],
}


def chrome(lang, navkey, canonical, alt):
    s = STRINGS[lang]
    other_label, other_href, other_lang = s["otherlang"]
    this_label = "English" if lang == "en" else "हिन्दी"

    langs = (
      '<a href="/" {}lang="en">English</a>'
      '<a href="/hi/" {}lang="hi">हिन्दी</a>'
    ).format('aria-current="true" ' if lang == "en" else "",
             'aria-current="true" ' if lang == "hi" else "")

    nav = "".join(
      '<a href="{}"{}>{}</a>'.format(href, ' aria-current="page"' if k == navkey else "", label)
      for k, href, label in NAV[lang])

    home = "/" if lang == "en" else "/hi/"

    head = u'''<div class="utility">
  <div class="wrap">
    <span class="indep">{indep}</span>
    <nav class="langs" aria-label="Language">{langs}</nav>
  </div>
</div>

<div class="masthead">
  <div class="wrap">
    <a class="wordmark" href="{home}">
      <span class="mark" aria-hidden="true"><i></i><i class="on"></i><i></i><i></i><i></i><i class="on"></i><i class="on"></i><i></i><i></i></span>
      <span><b>{brand}</b><span>{tagline}</span></span>
    </a>
    <a class="official" href="{officialurl}" rel="external noopener" target="_blank">{cta}</a>
  </div>
</div>

<nav class="sitenav" aria-label="Sections"><div class="wrap">{nav}</div></nav>

<div class="ticker">
  <div class="wrap">
    <b>{latest}</b>
    <span>{ticker} <time datetime="2026-12-05">{date}</time></span>
  </div>
</div>
'''.format(indep=s["independent"], langs=langs, home=home, brand=s["brand"],
           tagline=s["tagline"], cta=s["official_cta"],
           officialurl=s["official_url"], nav=nav,
           latest=s["latest"], ticker=s["ticker"],
           date=REVIEWED_EN if lang == "en" else REVIEWED_HI)

    guides = "".join('<li><a href="{}">{}</a></li>'.format(h, t) for h, t in FOOT_GUIDES[lang])
    offic  = "".join('<li><a href="{}" rel="external noopener" target="_blank">{}</a></li>'.format(h, t)
                     for h, t in OFFICIAL[lang])
    site   = "".join('<li><a href="{}">{}</a></li>'.format(h, t) for h, t in FOOT_SITE[lang])
    site  += '<li><a href="{}" lang="{}">{}</a></li>'.format(other_href, other_lang, other_label)

    foot = u'''<footer class="sitefoot">
  <div class="wrap">
    <div class="footcols">
      <div>
        <h4>{brand}</h4>
        <p>{about}</p>
        <p class="helpline">{meta}<br>{reviewed}</p>
      </div>
      <div><h4>{g}</h4><ul>{guides}</ul></div>
      <div><h4>{o}</h4><ul>{offic}</ul></div>
      <div><h4>{st}</h4><ul>{site}</ul></div>
    </div>
    <div class="disclaimer">{disc}</div>
    <div class="colophon"><span>{copy}</span><span>{reviewed}</span></div>
  </div>
</footer>
'''.format(brand=s["brand"], about=s["foot_about"], meta=s["meta"], reviewed=s["reviewed"],
           g=s["foot_guides"], guides=guides, o=s["foot_official"], offic=offic,
           st=s["foot_site"], site=site, disc=s["disclaimer"], copy=s["copyright"])

    return head, foot


LAYOUT = u'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="google-site-verification" content="dd7LBMSSNkDn6VwpKtwBdqEtPwZ8GqEfHsp0XcoKDco">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="{robots}">
{canon}{alts}
<meta property="og:type" content="website">
<meta property="og:title" content="{ogtitle}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{host}{canonical}">
<meta property="og:locale" content="{locale}">
<link rel="stylesheet" href="/s.css">
</head>
<body>
{head}
<div class="wrap">
{body}
</div>
{foot}
<script src="/calc.js"></script>
{scripts}
{schema}
</body>
</html>
'''


def build_page(p):
    lang = p.get("lang", "en")
    head, foot = chrome(lang, p.get("nav", ""), p["url"], p.get("alt"))
    body_path = os.path.join(CONTENT, lang, p["slug"] + ".html")
    with io.open(body_path, encoding="utf-8") as f:
        body = f.read()

    schema = p.get("schema", "")
    if schema:
        schema = '<script type="application/ld+json">\n%s\n</script>' % schema

    # hreflang only where a genuine counterpart exists. Pointing a page at a
    # loosely related translation is worse than declaring nothing.
    alts = []
    if p.get("alt_en"):
        alts.append('<link rel="alternate" hreflang="en" href="%s%s">' % (HOST, p["alt_en"]))
    if p.get("alt_hi"):
        alts.append('<link rel="alternate" hreflang="hi" href="%s%s">' % (HOST, p["alt_hi"]))
    if p.get("alt_en") and p.get("alt_hi"):
        alts.append('<link rel="alternate" hreflang="x-default" href="%s%s">' % (HOST, p["alt_en"]))

    canon = ""
    if p.get("canonical", True):
        canon = '<link rel="canonical" href="%s%s">\n' % (HOST, p["url"])

    html = LAYOUT.format(
        robots    = p.get("robots", "index,follow,max-snippet:-1,max-image-preview:large"),
        canon     = canon,
        lang      = "hi" if lang == "hi" else "en",
        title     = p["title"],
        desc      = p["desc"],
        ogtitle   = p.get("ogtitle", p["title"]),
        host      = HOST,
        canonical = p["url"],
        alts      = "\n".join(alts),
        locale    = "hi_IN" if lang == "hi" else "en_IN",
        head      = head,
        body      = body,
        foot      = foot,
        scripts   = p.get("scripts", ""),
        schema    = schema,
    )

    out = os.path.join(ROOT, p["out"])
    d = os.path.dirname(out)
    if d and not os.path.isdir(d):
        os.makedirs(d)
    with io.open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write(html)
    return out


def build_sitemap(pages):
    rows = []
    for p in pages:
        x = ""
        if p.get("alt_en"):
            x += '    <xhtml:link rel="alternate" hreflang="en" href="%s%s"/>\n' % (HOST, p["alt_en"])
        if p.get("alt_hi"):
            x += '    <xhtml:link rel="alternate" hreflang="hi" href="%s%s"/>\n' % (HOST, p["alt_hi"])
        rows.append(
          '  <url>\n'
          '    <loc>{host}{url}</loc>\n'
          '    <lastmod>2026-12-05</lastmod>\n'
          '    <changefreq>weekly</changefreq>\n'
          '    <priority>{pri}</priority>\n'
          '{x}'
          '  </url>'.format(host=HOST, url=p["url"], pri=p.get("priority", "0.7"), x=x))
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n'
           '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
           + "\n".join(rows) + "\n</urlset>\n")
    with io.open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8", newline="\n") as f:
        f.write(xml)


if __name__ == "__main__":
    from pages import PAGES
    built = [build_page(p) for p in PAGES]
    build_sitemap([p for p in PAGES if p.get("index", True)])
    print("built %d pages + sitemap.xml" % len(built))
    for b in built:
        print("  " + os.path.relpath(b, ROOT))
