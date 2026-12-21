# El Basha Trading website

This is a static copy of **elbashatrading.com** (Elbasha for F&B Procurement). It has the full home page, the *مقالات هامة* (Important Articles) blog and all 17 articles, with every image and all the text from the live site.

**Version 2 (redesign):** the layout is Arabic-first (right-to-left) with a modern dark and gold look. It has a hero section, animated stats, filterable product cards, a "why us" section, city coverage, a scrolling partners strip, the latest articles, a contact section with info cards, a floating WhatsApp button, and blog search, filters, reading time and related posts. The "15 years of experience" stat was removed. The company is presented as operating since 1991.

It's plain HTML, CSS and a small JavaScript file. There's no build step and nothing to install, and it runs on any static host.

## Preview locally

Open `index.html` in a browser. For the cleanest preview (so links behave exactly as they will online), serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Structure

```
index.html                      Home page (hero, about, stats, products, why us, coverage, partners, latest articles, contact)
مقالات-هامة/index.html          Important Articles listing (category filter + "More" paging)
مقالات-هامة/f/<slug>/index.html  One folder per article. Same URLs as the live site.
الصفحة-الرئيسية/ , الرئيسية/       Redirects from the old home-page URLs to /
404.html, sitemap.xml, robots.txt
assets/css/style.css            All styles (colours and fonts are variables at the top: gold #fbbb28, dark #0b0b0b)
assets/js/main.js               Mobile menu, scroll animations, counters, product filter, contact form, blog search/filter
assets/img/                     Logo, stats, products, partners, coverage map
assets/blog/                    Article cover images (post-00 = newest … post-16 = oldest)
assets/fonts/                   Cairo (Arabic + Latin), self-hosted
```

Article URLs keep the original Arabic slugs (`/مقالات-هامة/f/...`), so existing Google rankings and shared links keep working after the move.

## Deploy

Upload the whole folder as-is to any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages, or regular cPanel hosting (put it in `public_html`). Then point the `elbashatrading.com` DNS at the new host.

## Things to know or update

- **Contact form:** The original form posted through GoDaddy. Here, the form can send in two ways. One button opens the visitor's email app with the message filled in and addressed to `Ghalwash@elbashatrading.com` (the address from the website's own article). The other opens WhatsApp with the same message. To collect messages without the visitor's email app, connect a form service (Formspree, Netlify Forms, Web3Forms). Set the form's `action` in `index.html` and remove the submit handler in `assets/js/main.js`.
- **Phone and WhatsApp:** These are set to `+20 106 449 3999` in the header button, the WhatsApp button and the articles.
- **Copy that was rewritten:** On the old site, four product cards (poultry, cooked meats, packaging, cleaning) reused other products' descriptions. They now have their own text. The coverage section now lists the cities served (Ismailia, Port Said, Suez, Ain Sokhna, Cairo); these are taken from the site's own articles. Please confirm both with the client.
- **Left out on purpose:** The GoDaddy promo bar, the GoDaddy cookie banner, reCAPTCHA and GoDaddy analytics. There are no trackers now, so a cookie banner isn't needed. If you add Google Analytics or similar, add a consent banner too.
- **Footer year:** The year is fixed at build time. Edit it in each page's footer if needed.
- **Accessibility and performance:** The site includes a skip link and keyboard focus styles, and it honours reduced-motion settings. Images below the fold load lazily, and the fonts are self-hosted.
