#!/usr/bin/env python3
"""Build the Campbell Roofing concept site.

Each file in _src/pages/ is a page body. Its first line is a JSON header:
  <!--@ {"title": "...", "desc": "...", "nav": "services", "hero": {...}, "crumbs": [...], "scripts": [...]} -->
This script wraps every body in the shared head, header, footer, Storm Mode and phone bar,
and writes the finished page to the site root. Run:  python3 _src/build.py
"""
import json, pathlib, re, html

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "_src"
PHONE = "719-573-9395"
TEL = "tel:+17195739395"

NAV = [
    ("storm", "storm-help.html", "Storm help"),
    ("services", "services.html", "Roofing"),
    ("insurance", "insurance.html", "Insurance"),
    ("work", "our-work.html", "Our work"),
    ("about", "about.html", "About us"),
    ("contact", "contact.html", "Contact"),
]

SERVICES = [
    ("roofing.html", "Roof repair & replacement"),
    ("shingles.html", "Shingle options & Class 4"),
    ("gutters.html", "Gutters"),
    ("quote.html", "Online roof quote"),
]

SPRITE = (SRC / "sprite.svg").read_text()


def head(meta):
    extra = '\n  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">' if {"map", "leaflet"} & set(meta.get("scripts", [])) else ""
    title = meta["title"] + (" | Campbell Roofing, Inc." if meta.get("nav") != "home" else "")
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title)} (Concept)</title>
  <meta name="description" content="{html.escape(meta['desc'])}">
  <meta name="theme-color" content="#382d24">
  <meta name="robots" content="noindex, nofollow">
  <meta property="og:title" content="{html.escape(title)} (Concept)">
  <meta property="og:description" content="{html.escape(meta['desc'])}">
  <meta property="og:image" content="img/hero-pikes-peak.jpg">
  <link rel="icon" href="img/CRLogo-default.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">{extra}
  <link rel="stylesheet" href="styles.css">
</head>"""


def header(active):
    links = "\n".join(
        f'      <a href="{href}"{" aria-current=\"page\"" if key == active else ""}>{label}</a>'
        for key, href, label in NAV)
    return f"""<body>
<!-- Concept redesign for Campbell Roofing, Inc. Content and photos from campbellroofinginc.com. Built from _src/ by build.py. -->
{SPRITE}
<a class="skip-link" href="#main">Skip to main content</a>

<div class="concept-ribbon" role="note"><strong>Design concept</strong><span class="long"> · not the official Campbell Roofing website · prepared with AI assistance</span> · forms do not send. To reach Campbell, call <a href="{TEL}">{PHONE}</a>.</div>

<div class="utility">
  <div class="wrap">
    <p class="utility-msg"><svg aria-hidden="true" width="18" height="18"><use href="#i-clock"/></svg><span><span class="long">Office hours: </span>Mon–Fri, 8 am–5 pm<span class="long"> · Free storm inspections</span></span></p>
    <div class="utility-tools">
      <div class="textsize" role="group" aria-label="Text size">
        <span>Text size</span>
        <button type="button" data-size="normal" aria-pressed="true" aria-label="Normal text">A</button>
        <button type="button" data-size="large" aria-pressed="false" aria-label="Larger text">A</button>
        <button type="button" data-size="xlarge" aria-pressed="false" aria-label="Largest text">A</button>
      </div>
      <button type="button" class="storm-toggle" data-storm-open>
        <svg aria-hidden="true"><use href="#i-storm"/></svg><span class="label">Storm Mode</span>
      </button>
    </div>
  </div>
</div>

<header class="site-header">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="Campbell Roofing, home">
      <img src="img/CampbellLeftLogo-200.png" alt="Campbell Roofing" width="200" height="77">
    </a>
    <nav class="main-nav" id="main-nav" aria-label="Main">
{links}
    </nav>
    <div class="header-actions">
      <a class="header-phone" href="{TEL}"><small>Call us</small><strong>{PHONE}</strong></a>
      <a class="btn" href="book.html">Book free inspection</a>
      <button type="button" class="menu-btn" aria-expanded="false" aria-controls="main-nav">
        <svg aria-hidden="true"><use href="#i-menu"/></svg>Menu
      </button>
    </div>
  </div>
</header>
"""


def page_hero(meta):
    h = meta.get("hero")
    if not h:
        return ""
    crumbs = [("Home", "index.html")] + [tuple(c) for c in meta.get("crumbs", [])]
    trail = " ".join(
        f'<li><a href="{href}">{label}</a></li>' if href else f'<li aria-current="page">{label}</li>'
        for label, href in crumbs)
    actions = h.get("actions", True)
    btns = f"""
        <div class="page-hero-actions">
          <a class="btn btn-xl" href="book.html"><svg aria-hidden="true"><use href="#i-cal"/></svg>{h.get('cta', 'Book a free inspection')}</a>
          <a class="btn btn-xl btn-ghost-light" href="{TEL}"><svg aria-hidden="true"><use href="#i-phone"/></svg>{PHONE}</a>
        </div>""" if actions else ""
    return f"""
  <section class="page-hero" style="--hero-img:url('img/{h['img']}')" aria-labelledby="page-title">
    <div class="wrap" data-enter>
      <nav class="crumbs" aria-label="Breadcrumb"><ol>{trail}</ol></nav>
      <h1 id="page-title">{h['h1']}</h1>
      <p class="lede">{h['lede']}</p>{btns}
    </div>
  </section>
"""


CERTS = """<div class="certs" aria-label="Certifications">
        <div class="cert-lead">
          <article class="cert-card">
            <div class="cert-logo"><img src="img/cert-gaf-master-elite.jpg" alt="GAF Master Elite contractor logo" loading="lazy"></div>
            <div><h3>GAF Master Elite</h3><p>Lets us offer GAF's Silver Pledge and Golden Pledge warranties, with 10 or 25 years of workmanship coverage.</p></div>
          </article>
          <article class="cert-card">
            <div class="cert-logo"><img src="img/cert-owens-corning-platinum.jpg" alt="Owens Corning Platinum Preferred contractor logo" loading="lazy"></div>
            <div><h3>Owens Corning Platinum Preferred</h3><p>Lets us offer extended workmanship warranties backed by Owens Corning.</p></div>
          </article>
        </div>
        <div class="cert-also">
          <p>Also recognized by</p>
          <img src="img/cert-contractor-connection.jpg" alt="Contractor Connection" loading="lazy">
          <img src="img/cert-gaf-roof-for-troops.jpg" alt="GAF Roofs for Troops" loading="lazy">
        </div>
      </div>"""


def svc_aside(current):
    items = "\n".join(
        f'          <li><a href="{h}"{" aria-current=\"page\"" if h == current else ""}>{l}<svg aria-hidden="true"><use href="#i-chev"/></svg></a></li>'
        for h, l in SERVICES)
    return f"""<aside class="svc-aside">
        <div class="svc-card">
          <h2>Free inspection or estimate</h2>
          <p>Tell us what's going on and where your house is. We measure your roof from satellite and email you a quote. No obligation.</p>
          <a class="btn btn-block" href="book.html"><svg aria-hidden="true"><use href="#i-cal"/></svg>Book online</a>
          <a class="btn btn-ghost btn-block" href="{TEL}"><svg aria-hidden="true"><use href="#i-phone"/></svg>{PHONE}</a>
          <p class="svc-hours">Mon–Fri, 8 am–5 pm</p>
        </div>
        <nav class="svc-nav" aria-label="Our services">
          <h2>Our services</h2>
          <ul>
{items}
          </ul>
        </nav>
      </aside>"""


def footer(meta):
    svc = "\n".join(f'          <li><a href="{h}">{l}</a></li>' for h, l in SERVICES)
    scripts = '<script src="app.js"></script>'
    if "map" in meta.get("scripts", []):
        scripts += '\n<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>\n<script src="map.js"></script>'
    elif "leaflet" in meta.get("scripts", []):
        scripts += '\n<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>'
    cta_hidden = ' hidden' if meta.get("nav") == "book" else ""
    return f"""
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-cta"{cta_hidden}>
      <div>
        <h2>Storm damage? Get a free roof inspection.</h2>
        <p>Family-owned in Colorado Springs since 1984.</p>
      </div>
      <div class="footer-cta-actions">
        <a class="btn btn-xl" href="book.html"><svg aria-hidden="true"><use href="#i-cal"/></svg>Book my inspection</a>
        <a class="btn btn-xl btn-ghost-light" href="{TEL}"><svg aria-hidden="true"><use href="#i-phone"/></svg>{PHONE}</a>
      </div>
    </div>
    <div class="footer-top">
      <div>
        <img src="img/CRLogo-default.png" alt="Campbell Roofing, established 1984" width="200" height="145" loading="lazy">
        <p>5027 List Dr<br>Colorado Springs, CO 80919</p>
        <p>Mail: PO Box 49155<br>Colorado Springs, CO 80949</p>
      </div>
      <div>
        <h3>Get help</h3>
        <ul>
          <li><a href="book.html">Book an inspection</a></li>
          <li><a href="callback.html">Have us call you</a></li>
          <li><a href="storm-help.html">After a storm</a></li>
          <li><a href="insurance.html">Insurance help</a></li>
          <li><a href="faq.html">Questions &amp; answers</a></li>
          <li><a href="financing.html">Financing</a></li>
          <li><a href="articles.html">Articles</a></li>
        </ul>
      </div>
      <div>
        <h3>Roofing</h3>
        <ul>
{svc}
        </ul>
      </div>
      <div>
        <h3>Company</h3>
        <ul>
          <li><a href="about.html">About us</a></li>
          <li><a href="our-work.html">Our work</a></li>
          <li><a href="reviews.html">Reviews</a></li>
          <li><a href="service-area.html">Service area</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="contact.html#portal-title">Current customers</a></li>
          <li><a href="{TEL}">{PHONE}</a></li>
          <li><a href="mailto:info@campbellroofinginc.com">info@campbellroofinginc.com</a></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© Campbell Roofing, Inc. Content and photos from campbellroofinginc.com.</span>
      <span>Design concept prepared with AI assistance · not the official site · forms do not send · <a href="privacy.html">Privacy</a></span>
    </div>
  </div>
</footer>

<div class="action-bar" role="region" aria-label="Quick actions">
  <a class="btn btn-light" href="{TEL}"><svg aria-hidden="true"><use href="#i-phone"/></svg>Call us</a>
  <a class="btn" href="book.html"><svg aria-hidden="true"><use href="#i-cal"/></svg>Free inspection</a>
</div>

<div class="storm-mode" id="storm-mode" role="dialog" aria-modal="true" aria-labelledby="storm-title">
  <div class="wrap">
    <div class="storm-top">
      <img src="img/CampbellLeftLogo-200.png" alt="Campbell Roofing" width="200" height="77">
      <button type="button" class="storm-exit" data-storm-close>Back to full site</button>
    </div>
    <h2 id="storm-title">Storm Mode</h2>
    <p class="lede">Just the essentials, extra large. Pick one.</p>
    <div class="storm-big">
      <a class="btn" href="{TEL}"><svg aria-hidden="true"><use href="#i-phone"/></svg><span>Call {PHONE}<small>Mon–Fri, 8 am–5 pm</small></span></a>
      <a class="btn btn-light" href="book.html"><svg aria-hidden="true"><use href="#i-cal"/></svg><span>Book a free inspection<small>Three quick questions</small></span></a>
      <a class="btn btn-light" href="callback.html"><svg aria-hidden="true"><use href="#i-msg"/></svg><span>Have us call you<small>Just your name and number</small></span></a>
    </div>
    <div class="storm-tips">
      <h3>Water coming inside?</h3>
      <ol>
        <li>Catch the drip with a bucket or towels.</li>
        <li>If a wet ceiling spot is bulging, poke a small hole in it so the water drains into the bucket.</li>
        <li>A broken skylight or window needs attention right away. Call us.</li>
      </ol>
    </div>
  </div>
</div>

<dialog class="cinema" id="cinema" aria-labelledby="cinema-title">
  <div class="cinema-top">
    <h2 id="cinema-title">Video</h2>
    <button type="button" class="cinema-close" data-cinema-close><svg aria-hidden="true" width="22" height="22"><use href="#i-x"/></svg>Close</button>
  </div>
  <div class="cinema-frame" id="cinema-frame"></div>
  <p class="cinema-note">Want a free inspection of your own roof? <a href="book.html">Book online</a> or call <a href="tel:+17195739395">719-573-9395</a>.</p>
</dialog>

<dialog class="lightbox" id="lightbox" aria-label="Photo">
  <button type="button" class="lightbox-close" data-close><svg aria-hidden="true" width="20" height="20"><use href="#i-x"/></svg>Close</button>
  <figure id="lightbox-fig" style="margin:0"></figure>
</dialog>

{scripts}
</body>
</html>
"""


def build():
    pages = sorted((SRC / "pages").glob("*.html"))
    for p in pages:
        text = p.read_text()
        m = re.match(r"<!--@\s*(\{.*?\})\s*-->\n", text, re.S)
        if not m:
            raise SystemExit(f"{p.name}: missing header")
        meta = json.loads(m.group(1))
        body = text[m.end():]
        body = re.sub(r"\{\{svc_aside\}\}", lambda _: svc_aside(p.name), body)
        body = body.replace("{{google_rating}}", (SRC / "google-rating.html").read_text())
        body = body.replace("{{certs}}", CERTS)
        out = head(meta) + "\n" + header(meta.get("nav")) + '\n<main id="main">' + page_hero(meta) + body + "</main>\n" + footer(meta)
        (ROOT / p.name).write_text(out)
        print("built", p.name)


if __name__ == "__main__":
    build()
