# Lessons

Lessons from the websites we built. `ROUTINE.md` turns them into steps.
Lessons 1–69 were collected on 2026-12-06 from earlier projects. Add new lessons at the end,
with the date, the site, what happened and the rule.

Format for new lessons:

```
### 70. Short rule (YYYY-MM-DD, site)
What happened. Why it matters. The fix, and where the snippet or tool is.
```

## A. Site name, logo and favicon in Google

1. **The site name is the name, not the domain.** `WebSite` JSON-LD only on the home page, with the same name in `og:site_name`, `applicationName`, `Organization` and at the end of every title ("… | Name"). Google showed the domain until all of these matched. *(Björkstaden, NK Solutions, Pond)*
2. **Shared names need the domain last in `alternateName`.** A unique name gets no domain in `alternateName`. A name that other companies also use gets the lowercase domain last, plus the spellings people search for ("NKSolutions", "Polar Scrims"). *(NK Solutions, 2026-11-26)*
3. **Favicon in multiples of 48 px.** 48, 96, 192 and `favicon.ico`, plus `icon.svg` and a 180 px Apple icon. Google uses a 48 px grid. *(JU Bygg, Pond)*
4. **The logo is never stretched.** Square, centred in Google's round icon, transparent in the tab. The Organization logo is square. *(Björkstaden)*
5. **Share image on every page.** 1200x630 and a large Twitter card. In Next.js, a page's `openGraph` replaces the parent's, so set the image in every page. *(Pond)*
6. **Never change the client's logo.** *(NK Solutions)*

## B. SEO

7. **Every page has its own title, description, canonical and hreflang** (sv, en, x-default). *(all)*
8. **Titles use one style**, for example a capital letter after "–". *(Björkstaden)*
9. **Subpage titles in Google must match the page**, for example "Fälgrenovering". *(Björkstaden)*
10. **Structured data:** Organization (logo, `sameAs`, contactPoint), WebSite, FAQPage, BreadcrumbList, Article, DefinedTermSet. *(NK Solutions, Pond)*
11. **Many real subpages and a large footer with links** (services, guides, glossary, cities). This gives sitelinks under the result in Google. *(NK Solutions, JU Bygg, Pond)*
12. **No `#` in links to pages.** Use real URLs (`/services`, not `/#services`). The owner found `#` URLs ugly, and Google does not index sections as pages. *(Polar Scrims, NK Solutions)*
13. **No wrong dates in the sitemap.** `lastModified` is never in the future. Leave it out if you do not know it. *(Pond)*
14. **An unknown URL gives a real 404**, not a copy of the home page (a catch-all rewrite caused this). *(Pond)*
15. **Text loaded by JS after load is not seen by Google.** Render it in the HTML. The legal pages were fetched on the client and were empty for crawlers. *(Pond)*
16. **Link social profiles** with `sameAs` and icons. *(Björkstaden)*
17. **Same name, address and phone everywhere**, organisation number in the footer. Build a Google Business Profile and directory entries. *(Björkstaden, NK Solutions)*

## C. GEO (AI search)

18. **`llms.txt` per llmstxt.org:** H1, quote, sections with links, "Optional". Generate it in the build so new pages come with it. *(Pond)*
19. **robots.txt must not block the AI bots.** The search bots matter most: OAI-SearchBot and ChatGPT-User (ChatGPT), Claude-SearchBot and Claude-User, PerplexityBot, and Bingbot (ChatGPT's web search uses Bing). GPTBot and ClaudeBot are for training. Cloudflare's "Block AI bots" setting blocks them without a change in robots.txt. *(NK Solutions; bot names added 2026-12-14)*
20. **English version under `/en` with a language switch.** *(NK Solutions, Pond)*
21. **One H1 per page, clean heading order, facts in plain text:** prices and what is included. AI answers quote plain facts. *(NK Solutions)*
21a. **`llms-full.txt` and a markdown copy of every page.** llmstxt.org also asks for these. `llms.txt` alone gives only the links, so an AI tool must still read the HTML. Run `tools/llms-md.mjs` after the build: it writes `/page.md` (or `/page/index.html.md`), `llms-full.txt` and a `<link rel="alternate" type="text/markdown">` in each page. *(Pond, 2026-12-06: missed in the first routine)*
21b. **`llms.txt` links every main page as a markdown link,** also the home page, about and contact. A URL in a sentence is not a link that tools follow. *(JU Bygg, Björkstaden, 2026-12-06)*
21c. **`.txt` and `.md` files get `charset=utf-8` in the Content-Type header** (`vercel.json` or `firebase.json`). Without it, å, ä and ö can show as broken characters. *(Pond, 2026-12-06)*

## D. Indexing after launch

22. **Search Console:** verify, submit the sitemap, request indexing. *(all)*
23. **Bing Webmaster Tools and IndexNow** (key file in the root). *(Polar Scrims, NK Solutions)*
24. **Wait 2–4 weeks before you change more code for the site name.** Google updates the name and icon slowly. *(NK Solutions)*

## E. Mobile: no twitch

25. **Lock the screen height in px once.** Set `--vp` at load and measure again only when the width changes. Never use vh, svh, dvh or `innerHeight` for screen-tall parts. The address bar changes the height while you scroll, and everything that depends on it jumps. This was the most annoying bug on several sites. See `snippets/viewport-lock.html`. *(NK Solutions, Pond, Björkstaden)*
26. **`overflow-x: clip` on html and body, in `<head>`.** No white edge on the right and no zoom out. *(Björkstaden, NK Solutions)*
27. **All images have width and height**, so nothing jumps when they load. *(NK Solutions)*
28. **Fonts: preload and `display: block`**, so the text does not change font while it loads. *(Pond)*
29. **Sections that slide over a fixed hero start at least 25 % of a screen height lower.** *(NK Solutions)*
30. **Test with `tools/mobile-test.mjs` and `tools/review.mjs` before every launch.** *(NK Solutions)*

## F. Video and images

31. **Background video always plays:** `muted`, `playsinline`, `autoplay`, and starts again when the visitor comes back to the tab. Never a play button. *(Björkstaden)*
32. **The dark overlay on the video stays all the time**, not only for the first second. *(Björkstaden)*
33. **Compress all video and images.** Video with `faststart` and no metadata. See `snippets/compress-media.md`. *(Björkstaden, NK Solutions)*
34. **No file names or metadata that show AI** (visible in F12). *(NK Solutions)*
35. **iPhone and iPad: check edges and white gaps around video.** *(Björkstaden)*

## G. Accessibility

36. **Contrast at least 4.5:1 on all text.** *(Pond)*
37. **Dark mode:** a real dark theme, or `color-scheme: only light`, so text does not turn pale when the browser forces dark mode. *(Pond)*
38. **Skip link and `<main id="main">`.** *(Pond)*
39. **Tap targets at least 24 px.** *(Pond)*
40. **Text at least 12 px, and `text-wrap` balance/pretty.** *(Pond)*
41. **`lang` on parts in another language.** *(Pond)*
42. **`prefers-reduced-motion` stops animations.** *(Pond)*
43. **Run `impeccable` detect/audit and Chrome's Modern Web Guidance.** *(Pond)*

## H. Design and content

44. **One message in the hero and one thread through the page.** *(NK Solutions, 2026-12-06)*
45. **No "AI slop":** no labels above headings, no two-colour headings, no grids of identical cards, no coloured underlines on words. Use the frontend-design skill. *(NK Solutions, Polar Scrims, Pond)*
46. **Start from the client's own identity and real photos.** *(NK Solutions)*
47. **Animations are fast and start only when the part is on screen.** *(Pond)*
48. **Never invent reviews, numbers or certifications.** Show reviews only when they are real. *(Pond, NK Solutions)*
49. **Text never leaves its box, also with long words.** *(NK Solutions templates)*
50. **Do not show "coming soon" when there is nothing.** *(Polar Scrims)*
51. **A service page does not show the list of services again at the top.** *(Björkstaden)*

## I. Header, menu and footer

52. **Mobile menu:** clean, languages written out ("Svenska / English"), submenus as accordions. *(Polar Scrims, Pond)*
53. **A `fixed` menu inside a header with `backdrop-filter` gets stuck** (the filter makes a new containing block). Put the menu outside the header. *(Pond)*
54. **Only one active item in the menu. Menu items on the same height.** *(Björkstaden)*
55. **The footer is always at the bottom, also on short pages.** *(Polar Scrims)*
56. **FAQ topics become a dropdown on mobile.** *(Pond)*

## J. Forms, analytics and legal

57. **Forms:** file upload when needed, a note to check the spam folder, a thank-you page or an event for conversions. *(Björkstaden)*
58. **Analytics and ad tags load only after consent.** *(NK Solutions, Pond)*
59. **Keep click tracking when a page is rebuilt.** *(Pond)*
60. **Privacy policy and terms linked in the footer.** *(NK Solutions, Pond)*
61. **Apps: validate everything on the server.** The user can never change credits in the browser. *(Polar Scrims)*

## K. Hosting and launch

62. **Test address with `noindex` and `Disallow: /`.** Remove both at launch. *(NK Solutions, Pond)*
63. **One repo per client site**, where a push to main is live. Never connect a client project to another client's repo. *(JU Bygg)*
64. **Never push live without approval.** *(Björkstaden)*
65. **Vercel CLI: deploy with `--archive=tgz`** (many small files fail without it). *(NK Solutions)*
66. **DNS: never touch MX, SPF or DMARC when you move a domain.** Copy the mail records if the nameservers move. *(Polar Scrims, JU Bygg)*
67. **www → apex, and old domains redirect with 301/308.** *(NK Solutions)*
68. **A "built by" credit in the footer: ask the owner first.** An "About this website" page is an option that does not look like a watermark. *(Björkstaden, Polar Scrims, Pond)*

## L. The routine

69. **Read the routine at every website build. Add a lesson after every large fix.** *(2026-12-06)*

## M. AI agents, Bing and AI copy (2026-12-14)

70. **Lighthouse has an "Agentic browsing" category** (Chrome 150 or later). It checks that `/llms.txt` does not give a server error (a 404 is "not applicable"), accessible names and labels, layout stability (CLS), WebMCP on forms, and `ard.json`. `ard.json` (Agentic Resource Discovery, spec v0.91) is optional and new: watch it, do not add it yet. *(Björkstaden)*
71. **Forms get declarative WebMCP:** `toolname` and `tooldescription` on the `<form>`, so AI agents in the browser know what the form does. React types do not know the attributes, so spread them: `{...{ toolname: "request_quote", tooldescription: "..." }}`. *(Björkstaden)*
72. **Bing counts `alt=""` as missing alt text.** Every content image gets a short description. Use `alt=""` only on a decorative image that also has `aria-hidden="true"`. Titles over 70 characters also give a Bing warning; keep titles at 60 or less and descriptions at 155 or less. *(Björkstaden)*
73. **"Added in Bing Webmaster Tools" does not mean "indexed".** Search `site:domain` and the company name in quotes on bing.com. ChatGPT's web search uses Bing, so a site Bing does not show is not in ChatGPT's answers. Use URL inspection, "Request indexing" and IndexNow. *(Björkstaden)*
74. **AI answers for "best X in a region" use more than the site.** Local questions ("X in a town") use map data: Google Business Profile and Bing Places. Region questions use reviews (count and rating) and mentions on other sites, such as directories. The site text alone does not win them. *(Björkstaden)*
75. **Write AI-facing text as concrete facts with numbers**, such as sizes, weights, lead times and named products. Write an extra service as a capability with its condition ("primer for harsh environments and on request"), not as a hedge ("primer if needed"). Never claim a certification the company does not have, and do not put negative facts ("no certifications") in `llms.txt`. Check facts with the owner. *(Björkstaden)*
76. **When the home page changes, check every subpage that repeats its facts or components.** Use one component and one list of steps for a thing, and use it on both pages. Two copies drift apart. *(Björkstaden)*
77. **A prerendered SPA that mounts with `createRoot` replaces the HTML, so `#anchor` links land at the top.** After mount, scroll to `location.hash`. Prefer hydration when the framework supports it. *(Björkstaden)*

## N. From Polar Scrims (2026-12-14)

78. **The name must be visible text, the way people search for it.** "Polar Scrims" (with a space) did not find polarscrims.com, while "Polarscrims" did. `alternateName` already had the spelling. The fix: put the name in the H1 or the first sentence on the home page ("Polar Scrims runs open scrims all day…"). A small label with the name above the H1 was tried first; the owner called it AI slop (lesson 45), so it went into the sentence instead. *(Polar Scrims)*
79. **IndexNow after every deploy, not only at launch.** Bing and ChatGPT search pick up changed pages in hours instead of weeks. `tools/indexnow.mjs` reads the sitemap, sends only pages whose HTML changed, and saves the hashes in `indexnow-sent.json`. Commit that file, so the next run knows what was sent. Run it only when the deploy is live (the tool checks the key file first). *(Polar Scrims)*
80. **SEO tools need to know the server routes and the private pages.** An Express or rewrite route (`/auth/login`, `/dropmap`) has no file, so `seo.py` called it a broken link; pass it with `--routes`, or Disallow it in robots.txt. A private app page has `noindex`, is left out of the sitemap, and is skipped by `seo.py` and `titles.py`. `seo.py` warns when a noindex page is in the sitemap. The `vercel.json` snippet used to send `noindex` on every path: a copy to a live site would hide it from Google, so the test-only header now lives as a comment in `snippets/robots.txt`. *(Polar Scrims, routine review)*
81. **`llms-md` must not treat `<img aria-hidden>` as an element with a closing tag.** On Polar Scrims, `aria-hidden` on decorative logos made the markdown copy drop everything up to the next closing tag, with real text in it. The tool now removes hidden void elements (`img`, `br`, `hr`, `input`, `source`) on their own. After a change to markdown output, diff `index.html.md` before you commit. Also: a "Last updated" date that comes from the build date moves on every build; use a fixed date. *(Polar Scrims, 2026-12-14)*

## O. From JU Bygg och Montage (2026-12-14)

82. **No `#` in any link: not `/#bilder`, not `#kontakt`, not `#top`.** The owner's rule, for every site. On JU Bygg the menu had "Bilder" to `/#bilder` and the buttons went to `#kontakt` on the home page. Menu items and buttons go to real pages (`/kontakt/`, `/`). A section that has no page of its own is not in the menu: build the page first (`/bilder/` when there are real photos), or leave the item out. A skip link to `<main id="main">` is the only exception. *(JU Bygg och Montage)*

## P. Chrome guidance, all sites (2026-12-14)

83. **WebMCP needs more than `toolname`.** Lighthouse "WebMCP schema validity" fails when a form has only one of `toolname` and `tooldescription`, or when a required field has no `name`. React forms with controlled inputs often have no `name` at all (Björkstaden: all fields of the quote and freight forms). Give every field a `name`, and a `<label>` or `toolparamdescription`. A chat box is a form too (NK: `ask_nk_assistant`). Personal fields get `autocomplete` (`name`, `email`, `tel`). Lighthouse also warns above 40 tools on a page; use action names such as `request_quote`. `seo.py` now checks forms. *(NK Solutions, Björkstaden)*
84. **Chrome's "Modern web guidance" lists old JS patterns with a built-in replacement:** click-outside code for dialogs becomes `<dialog closedby="any">`, overlay code becomes `popover`/`popovertarget`, error styles before typing become `:user-invalid`, textarea auto-height becomes `field-sizing: content`, double dark-mode blocks become `light-dark()`, Enter-to-send in a chat checks `e.isComposing`, and CDN scripts get `integrity` + `crossorigin="anonymous"`. Use them in new code; change old code only when you touch it. The guidance also comes as a Claude Code plugin (`GoogleChrome/modern-web-guidance`) and a scan, `npx modern-web-guidance@latest legacy-scan <path>`. Section 5 of the routine lists the pages to read again at each run. *(all sites)*

## Q. From the Pond prototype (2026-12-21)

85. **A page that fits the window is not a twitch.** The browser reports a page height of at least the window height, so `mobile-test.mjs` called a full-screen app page a twitch (`doc: 740 -> 812`) when nothing moved. The tool now accepts a page height that equals the window height, and still finds a hero in `vh`, a layout in `%` and a long page in `dvh`. After a change to the tool, run it on small pages that do and do not twitch. *(Pond)*

## R. Stripe, from Polar Scrims (2026-12-21)

86. **Let Stripe host the payment.** Stripe Checkout takes the payment and Stripe's customer portal lets the buyer change or cancel, so card details never touch the site. The webhook needs the raw request body to check Stripe's signature. Prices excl. VAT with Stripe Tax need the buyer's address; for a returning customer Checkout must be allowed to save it (`customer_update`). Digital perks that start at once need a checkbox where the EU buyer asks for that inside the 14-day withdrawal period, and a terms-of-sale page. Newer API versions keep the billing period on the subscription item, not on the subscription. *(Polar Scrims)*
87. **Plan for disputes before the first one.** A stolen card bought a 5 € subscription; Stripe called it highest risk and let it through, and no 3D Secure was done. Eight days later came an early fraud warning, and eight days after that a dispute. The dispute fee (200 kr) is charged when the dispute opens and does not come back, even if you win; countering costs one more fee. A refund does not stop an open dispute. What the site now does: Checkout asks for 3D Secure (`payment_method_options.card.request_three_d_secure: 'challenge'`), which usually moves the loss for a stolen card to the bank. The webhook also takes `charge.dispute.created` and `radar.early_fraud_warning.created`: it cancels the subscription at once, removes the perks and tells staff. On a fraud warning it refunds at once with reason `fraudulent` (that also blocks the card), but never a payment already disputed, which would pay the buyer twice. New event types must also be turned on for the webhook in the Stripe dashboard: code alone gets nothing. *(Polar Scrims)*
88. **3D Secure is a request, not a rule.** The bank decides. In the EU, small payments (under about 30 €) are often let through without it, cards from outside the EU follow other rules, and monthly renewals usually need no new approval. So also check Radar's rules in the Stripe dashboard: block payments with the highest risk. That is the owner's setting. *(Polar Scrims)*
89. **Money actions are the owner's.** Refunds, accepting or countering a dispute and cancelling a subscription need the owner's yes, or the owner does them in Stripe. Agreed exception: the automatic refund on a fraud warning (lesson 87). A small dispute with weak proof (only that an account got the perks) is not worth countering: accept it. Never put Stripe keys in chat; a restricted live key starts with `rk_live_`. *(Polar Scrims)*

## S. From the SEO audit of the NK sites (2026-12-25)

90. **City pages that differ only in the city name are doorway pages.** Google's spam policies name "substantially similar pages" for cities and regions. City pages made from one template easily share more than 80 % of their text. The rule: a city page exists only when it has something of its own to say. Give each page facts about that place from official statistics with the source and the year (Sweden: SCB has a free API with jobs per industry and commuting per municipality), what you build for those industries, the road distance and how you meet, one project that fits, and its own questions. Redirect the rest to the service page with 301, and take them out of the footer, the sitemap and `llms.txt`. Check with `tools/overlap.py`: aim for under 50 %. *(NK Solutions)*
91. **Choose which pages to keep from Search Console, not from a wish list.** Look at the average position per query first. Queries at 15–40 are worth work. At 80–95 a better text on that page rarely helps; reviews, links and ads do more. Say what the change can give before you do it: a query with few impressions a month gives few leads, also in first place. *(NK Solutions)*
92. **Numbers and examples on the page must be true.** Look for fixed figures that nobody measured (uptime), example companies in graphics that can be read as customers, and ranking claims without proof. Use a real example, a measured number with its source, or no number. Keep figures from statistics in a data file made from the source, so nobody types a percentage by hand. *(NK Solutions)*
93. **Read `llms-full.txt` and one `.md` copy as a person would.** A test button that was hidden on the page ("Test: replay intro") was in the text that AI tools read. Also look for old prices, English words on Swedish pages and facts that differ between pages. *(NK Solutions)*
94. **Google no longer shows FAQ results (ended May 2026).** Keep visible questions and answers: they help readers and AI answers. Do not promise the owner stars or an FAQ box in Google, and do not add the same FAQ to every page. *(NK Solutions)*
95. **A slow intro hurts visitors more than ranking.** On a home page where the text came after a 5 second intro, LCP was 5 s, and 10 s on a slow phone. Google still reads the text, because it is in the HTML, and speed is a small factor. On a new site, show the heading and one button at once and let the animation play behind them. On a finished site, ask the owner: here the owner preferred the intro, and that is a fair choice. Do not present it as a large SEO win. *(NK Solutions)*
96. **Two sites in the same language need separate jobs.** An `/en` version and a separate site for another country easily get almost the same pages. Decide which one is for which country, and either connect them with hreflang or make the texts different. *(NK Solutions)*
97. **The cookie box must never cover the heading or the main button on a phone.** Show it only to visitors who have something to accept. NK shows it only when the visit comes from an ad (`gclid`, `gbraid` or `wbraid` in the address). *(NK Solutions)*
98. **Check the client's live site before you describe the project.** A project page and city pages can describe what was planned, or how the site was at launch, and be wrong later. Before you publish or reuse such a text, open the live site and check each claim: which files the form accepts, whether there is a form at all, how many pages, which languages. *(NK Solutions)*
99. **Tell IndexNow about removed pages too.** A page that is redirected or gone leaves the sitemap, so a script that only reads the sitemap never reports it. `tools/indexnow.mjs` now sends such addresses once and then removes them from its state file. *(NK Solutions)*
