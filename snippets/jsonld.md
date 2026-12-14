# JSON-LD

Put each block in `<script type="application/ld+json">`. Check with
https://search.google.com/test/rich-results and with `python tools/seo.py`.

## Organization (every page, or at least the home page)

```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://example.com/#org",
  "name": "Name",
  "url": "https://example.com",
  "logo": "https://example.com/images/logo-512.png",
  "sameAs": ["https://www.linkedin.com/company/name", "https://www.instagram.com/name"],
  "contactPoint": { "@type": "ContactPoint", "contactType": "customer service", "email": "info@example.com", "telephone": "+46-...", "availableLanguage": ["sv", "en"] }
}
```

The logo is square, at least 112 px, best 512 px (lesson 4). Use `LocalBusiness` (or a
subtype) instead of `Organization` for a business with an address, and add `address`,
`geo`, `openingHours` and `vatID`.

## WebSite (home page only, lesson 1)

```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://example.com/#website",
  "name": "Name",
  "alternateName": ["Name AB", "NameAB", "example.com"],
  "url": "https://example.com/",
  "publisher": { "@id": "https://example.com/#org" },
  "inLanguage": "sv-SE"
}
```

`name` must be the same as `og:site_name`, `applicationName` and the end of every title.
`alternateName` (lesson 2): for a unique name, leave out the domain. For a shared name, put the
lowercase domain last. Put the same list in `Organization.alternateName`.

`alternateName` does not make a search for the name work on its own (lesson 78). The name, written
the way people type it ("Polar Scrims", with the space), must also be visible text on the home
page: in the H1 or the first sentence under it. Not as a small label above the H1 (lesson 45).

## BreadcrumbList (every subpage)

```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
    { "@type": "ListItem", "position": 2, "name": "Services", "item": "https://example.com/services" }
  ]
}
```

## FAQPage (pages with questions and answers that are visible on the page)

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "What does it cost?", "acceptedAnswer": { "@type": "Answer", "text": "From 189 kr/month. ..." } }
  ]
}
```

## Article (guides and blog posts)

```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Title",
  "description": "Short description",
  "image": "https://example.com/images/og.png",
  "datePublished": "2026-12-01",
  "author": { "@type": "Organization", "name": "Name" },
  "publisher": { "@id": "https://example.com/#org" },
  "mainEntityOfPage": "https://example.com/guides/slug"
}
```

## Meta tags that go with it

```html
<title>Page – Topic | Name</title>
<meta name="description" content="100–160 characters." />
<link rel="canonical" href="https://example.com/page" />
<!-- hreflang only when the page exists in more than one language. One-language site: leave all three out. -->
<link rel="alternate" hreflang="sv" href="https://example.com/page" />
<link rel="alternate" hreflang="en" href="https://example.com/en/page" />
<link rel="alternate" hreflang="x-default" href="https://example.com/page" />
<meta name="application-name" content="Name" />
<meta property="og:site_name" content="Name" />
<meta property="og:image" content="https://example.com/images/og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
```
