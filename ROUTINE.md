# Website routine

Go through this file once per project: when the main build is done, when the bug-fixing phase
starts, or before launch. Do every step that applies. Do not read it again for small changes.
The numbers in brackets point to the lesson in `LESSONS.md`.

**Two hard gates. A site does not go live until both pass:**

1. `node tools/mobile-test.mjs <url> <every page>` shows **no TWITCH** and no overflow. [25]
2. The owner approved the launch. [64]

---

## 0. The scroll twitch (read this first, every time)

The twitch: on a phone, the page jumps while you scroll. The browser shows and hides its
address bar, the viewport height changes, and every element that depends on that height
moves. Visitors see this at once. It makes the whole site feel broken.

Rules, no exceptions:

- [ ] Never use `vh`, `svh`, `dvh`, `lvh`, `100%` of the viewport or `window.innerHeight` for a
      screen-tall element. Use the locked height `--vp` from `snippets/viewport-lock.html`. [25]
- [ ] Measure `--vp` **once** at load. Measure it again only when the **width** changes
      (rotation). Never on a height-only resize. [25]
- [ ] Canvas, WebGL, video and sticky or pinned sections take their size from `--vp` too.
      A canvas that resizes on every `resize` event twitches. [25]
- [ ] Scroll-driven effects (GSAP ScrollTrigger and similar): set `ignoreMobileResize: true`
      and do not refresh on a height-only resize. [25]
- [ ] `overflow-x: clip` on `html` and `body`, set in `<head>`. No white edge on the right, no
      zoom out. [26]
- [ ] Every image and video has `width` and `height`. Fonts use preload and `font-display: block`
      or `optional`. Nothing may move while it loads. [27, 28]
- [ ] Sections that slide up over a fixed hero start at least 25 % of a screen height lower. [29]
- [ ] Test: `node tools/mobile-test.mjs <url> / /page2 ...` on **every** page. Then test on a real
      iPhone in Safari: scroll down slowly, then fast, then back up. [30]

If the test shows TWITCH, fix the cause. Do not hide it with a transition or a delay.

---

## 1. Before you build

- [ ] Get the real name, logo, photos, facts, prices and contact details from the owner.
      Never invent reviews, numbers, customers or certifications. [46, 48]
- [ ] Never change the client's logo. [6]
- [ ] Decide the site name. It is the name, not the domain. Check if other companies share the
      name (search Google for it). [1, 2]
- [ ] Plan real subpages with real URLs: services, guides, glossary, cities, FAQ. No one-page
      site with `#` links. [11, 12]
- [ ] Plan the languages. A second language goes under `/en` with a language switch. [20]
- [ ] Plan one message for the hero and one thread through the whole page. [44]
- [ ] Read the local rules file if it exists (see the skill). It has the owner's own rules for
      repos, hosting and credits.

## 2. While you build

### Name, logo and icons
- [ ] Same site name in `<title>` ("Page – Topic | Name"), `og:site_name`, `applicationName`,
      `Organization.name` and `WebSite.name`. [1]
- [ ] `WebSite` JSON-LD only on the home page. [1]
- [ ] Unique name: no domain in `alternateName`. Shared name: put the lowercase domain **last**
      in `alternateName`, plus spelling variants people search for. [2]
- [ ] The name, written the way people search for it (with spaces), is visible text on the home
      page: in the H1 or the first sentence. Not a small label above the H1. [78, 45]
- [ ] Favicon set: `favicon.ico` (16, 32, 48), `icon.svg`, PNG at 48, 96 and 192, and
      `apple-touch-icon` at 180. See `snippets/favicon.md`. [3]
- [ ] The icon is square, centred, not stretched, transparent in the tab. The Organization logo
      is square (512 px). [4]
- [ ] Share image 1200x630 and `twitter:card = summary_large_image` on every page. Set it in
      every page's metadata if the framework replaces the parent's Open Graph. [5]

### SEO
- [ ] Every page: its own title and description, and a canonical. hreflang (sv, en, x-default)
      only when the site has more than one language. [7]
- [ ] Private pages (app, login, admin) have `noindex` and are not in the sitemap. [80]
- [ ] Title 60 characters or less, description 155 or less. Every content image has real alt
      text; `alt=""` only with `aria-hidden="true"`. [72]
- [ ] When the home page changes, check every subpage that repeats its facts or components. [76]
- [ ] `#anchor` links from another page land on the anchor (prerendered SPAs reset the scroll). [77]
- [ ] Titles use the same style everywhere. Subpage titles say what the page is. [8, 9]
- [ ] JSON-LD: Organization (logo, `sameAs`, contactPoint), WebSite (home only), BreadcrumbList,
      FAQPage, Article, DefinedTermSet where it fits. See `snippets/jsonld.md`. [10]
- [ ] A large footer with links to all important subpages. [11]
- [ ] No `#` in any link: not `/#services`, not `#contact`, not `#top`. Menu items and buttons go to
      real pages (`/services`, `/contact`, `/`). A section without its own page stays out of the
      menu. Only the skip link may use `#main`. [12, 82]
- [ ] Sitemap with only real pages. No `lastModified` in the future; leave it out if you do not
      know it. [13]
- [ ] An unknown URL gives a real 404 status, not a copy of the home page. [14]
- [ ] All text that matters is in the HTML. Text loaded by JS after load is not seen. [15]
- [ ] City, region and product pages: each one has its own facts, project and questions. Run
      `python tools/overlap.py <build> <folder>`: under 50 % shared text. No own facts means no page:
      redirect it with 301. [90]
- [ ] Every claim about a client project is checked against the live client site. [98]
- [ ] Before you write or remove such pages, check the average position in Search Console. [91]
- [ ] FAQ: visible questions that fit the page, not the same list on every page. Google shows no FAQ
      results since May 2026. [94]
- [ ] Two sites in the same language: decide which country each one is for. [96]
- [ ] Social profiles in `sameAs` and as icons. Same name, address and phone everywhere;
      organisation number in the footer. [16, 17]

### GEO (AI search)
- [ ] `llms.txt` per llmstxt.org: H1, quote, sections with links, "Optional". Generate it in the
      build so new pages are included. See `snippets/llms.txt`. [18]
- [ ] `llms.txt` links the home page, about, contact and every service and guide as markdown
      links, not as URLs in a sentence. [21b]
- [ ] `llms-full.txt` and a `.md` copy of every page: add `tools/llms-md.mjs` to the build
      (copy it into the site's `scripts/`). Static site without a build: run it, and commit the
      files. [21a]
- [ ] `.txt` and `.md` files are sent with `charset=utf-8` (see `snippets/vercel.json`). [21c]
- [ ] `robots.txt` does not block the AI search bots: OAI-SearchBot, ChatGPT-User,
      Claude-SearchBot, Claude-User, PerplexityBot, Bingbot. On Cloudflare, "Block AI bots" is
      off. `tools/seo.py` checks the file. [19]
- [ ] One H1 per page, clean heading order, facts in plain text: prices, what is included,
      who it is for. [21]
- [ ] AI-facing text has concrete facts with numbers. Extra services are capabilities with a
      condition, not hedges. No certification claims, no negative facts in `llms.txt`. [75]
- [ ] Every number, example and case on the page is true and has a source. No invented customers, also
      not in graphics. [92]
- [ ] Read `llms-full.txt` and one `.md` copy: no test text, hidden buttons or old prices. [93]
- [ ] Forms have `toolname` and `tooldescription` (declarative WebMCP), also a chat box. Every
      field has a `name` and a `<label>` (or `toolparamdescription`); name, email and phone have
      `autocomplete`. `tools/seo.py` checks it. [71, 83]
- [ ] Run Lighthouse "Agentic browsing" (Chrome 150+): `/llms.txt` gives 200, labels, CLS. [70]
- [ ] Modern HTML and CSS instead of old JS patterns: `<dialog closedby="any">`, `popover`,
      `:user-invalid`, `field-sizing: content`, `light-dark()`; scripts from a CDN have
      `integrity` and `crossorigin`. [84]

### Video and images
- [ ] Background video: `muted playsinline autoplay loop`, starts again on `visibilitychange`.
      Never a play button. See `snippets/background-video.html`. [31]
- [ ] A dark overlay on the video stays all the time. [32]
- [ ] Compress all images (AVIF or WebP) and videos (`-movflags +faststart`, no metadata). [33]
- [ ] No file names or metadata that show AI tools. [34]
- [ ] Check iPhone and iPad for edges and white gaps around video. [35]

### Accessibility
- [ ] Contrast at least 4.5:1 on all text, also small and muted text. [36]
- [ ] Dark mode: a real dark theme, or `color-scheme: only light` so forced dark mode does not
      make the text pale. [37]
- [ ] Skip link to `<main id="main">`. [38]
- [ ] Tap targets at least 24x24 px (44 px for main buttons). [39]
- [ ] Text at least 12 px. `text-wrap: balance` on headings, `pretty` on paragraphs. [40]
- [ ] `lang` on parts in another language. [41]
- [ ] `prefers-reduced-motion` stops animations. [42]
- [ ] Run `impeccable` (audit and detect) and Chrome's Modern Web Guidance if they are
      available. [43]

### Design and content
- [ ] No "AI slop": no small labels above headings, no two-colour headings, no grids of the same
      card, no coloured underlines on words. Use the frontend-design skill. [45]
- [ ] Animations are fast and start only when the element is on screen. [47]
- [ ] New site: the heading and one button are visible at once, also when an intro plays. Existing
      site: ask the owner first. [95]
- [ ] Text never leaves its box, also with long words (`overflow-wrap: anywhere` on narrow
      boxes). [49]
- [ ] No "coming soon" for things that do not exist. [50]
- [ ] A service page does not repeat the list of services at the top. [51]

### Header, menu and footer
- [ ] Mobile menu: clean, languages written out ("Svenska / English"), submenus as
      accordions. [52]
- [ ] A `position: fixed` menu must not be inside an element with `backdrop-filter`,
      `transform` or `filter`. Put the menu outside the header. [53]
- [ ] Only one active item in the menu. Menu items on the same baseline. [54]
- [ ] The footer stays at the bottom, also on short pages. [55]
- [ ] FAQ topic tabs become a dropdown on mobile. [56]

### Forms, analytics and legal
- [ ] Forms: file upload when needed, a note to check the spam folder, a thank-you page or a
      conversion event. [57]
- [ ] Analytics and ad tags load only after consent. [58]
- [ ] The cookie box does not cover the heading or the main button on a phone. [97]
- [ ] Keep click tracking when you rebuild a page. [59]
- [ ] Privacy policy and terms linked in the footer. [60]
- [ ] Apps: validate everything on the server. The user can never change credits or prices in
      the browser. [61]
- [ ] Payments: Stripe Checkout and Stripe's customer portal, so card details never touch the
      site. Card payments ask for 3D Secure. The webhook checks the signature and also listens
      for disputes and fraud warnings. [86, 87]
- [ ] Before live payments, the owner checks Radar: payments with the highest risk are
      blocked. [88]
- [ ] Refunds, disputes and other money actions need the owner's yes. [89]

## 3. Before launch

- [ ] `node tools/mobile-test.mjs <url> <every page>`: no TWITCH, no overflow. **(gate)** [25, 30]
- [ ] `node tools/review.mjs <url>`: no overflow, broken images, small text or console errors on
      four devices. [30]
- [ ] `python tools/seo.py <build> --routes a,b` and `python tools/titles.py <build>`: no remarks.
      `--routes` lists paths the server answers without a file (no leading `/` in Git Bash).
      [7–15, 80]
- [ ] `python tools/overlap.py <build>`: no pages that are almost copies of each other. [90]
- [ ] `node tools/speed.mjs <url> /`: LCP good or ok, CLS under 0.1. [27, 28]
- [ ] Test address has `noindex` and `Disallow: /`. Remove both on the live domain, and check
      that the live robots.txt allows crawling and the live pages send no `X-Robots-Tag: noindex`
      (`curl -sI https://domain/ | grep -i robots`). [62]
- [ ] `www` redirects to the apex (or the other way). Old domains redirect with 301/308. [67]
- [ ] DNS: never touch MX, SPF, DKIM or DMARC. If nameservers move, copy the mail records
      first. [66]
- [ ] The owner approved the launch. **(gate)** [64]

## 4. After launch

- [ ] Google Search Console: verify, submit the sitemap, request indexing of the main pages. [22]
- [ ] Bing Webmaster Tools and IndexNow: key file in the build folder, copy `tools/indexnow.mjs`
      into the site. [23, 79]
- [ ] After **every** push that changes pages, when the deploy is live: run IndexNow and commit
      `indexnow-sent.json`. It also reports removed pages once. [79, 99]
- [ ] After 1–2 weeks: search `site:domain` and the name in quotes on bing.com. Not there means
      not in ChatGPT's web answers. Request indexing. [73]
- [ ] Local business: Google Business Profile, Bing Places, directories with the same name,
      address and phone, and real reviews. These decide "best X in region" answers. [74]
- [ ] Check again after 2–4 weeks before you change more code for the site name or icon. [24]

## 5. Keep this routine alive

Sources to read again at each run, so the owner does not need to send links. Note what changed
as a lesson:
- Lighthouse agentic browsing: https://developer.chrome.com/docs/lighthouse/agentic-browsing
  (index of all audits: https://developer.chrome.com/docs/lighthouse/llms.txt)
- WebMCP: https://developer.chrome.com/docs/ai/webmcp
- Modern web guidance (Chrome): https://developer.chrome.com/docs/modern-web-guidance
- llms.txt spec: https://llmstxt.org/

- [ ] After every large fix or a bug that took time, add a lesson to `LESSONS.md` (date, site,
      what happened, the rule). If it is a new rule, add a step here. [69]
- [ ] If a tool or snippet was wrong, fix it in this repo, not only in the site.
- [ ] Commit the change. Push only when the owner says so.
