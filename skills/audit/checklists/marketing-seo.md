# Marketing and SEO

Mostly launch-time work for public pages. Keep a one-page product context file (docs/MARKETING.md: audience, problem, positioning, competitors, voice, real proof) so marketing work starts from facts, not guesses.

### MKT-01 | high | public-pages
**Each public page has a unique title and description.** `<title>` about 50 to 60 characters, meta description about 150 to 160, one `h1`, readable URLs.
- Check: metadata per route; duplicates across pages.

### MKT-02 | high | public-pages
**Links look good when shared.** Open Graph and Twitter/X card tags with a 1200×630 image on the home page and key pages.
- Check: `og:title`, `og:description`, `og:image` and `twitter:card` tags; the image exists at that size.

### MKT-03 | high | public-pages
**Search engines crawl the right things.** `sitemap.xml` lists the public pages; `robots.txt` doesn't block production and points to the sitemap; preview and staging deployments are `noindex`.
- Check: sitemap and robots files or routes; noindex handling outside production.

### MKT-04 | medium | public-pages
**Each page has one canonical address.** HTTPS only; `www` and the bare domain redirect to one of them; canonical tags are set; query strings don't create duplicate pages.
- Check: redirect config; canonical tags.

### MKT-05 | medium | public-pages
**Structured data where it fits.** JSON-LD for Organization, SoftwareApplication or MobileApplication, Product with Offer for pricing, and Article for blog posts, passing Google's Rich Results Test.
- Check: JSON-LD scripts; validation with the test tool is MANUAL.

### MKT-06 | high | web, mobile
**Analytics track what matters.** Product analytics is installed with events for signup, activation (the first key action) and purchase; it's disclosed in the privacy policy and consent-gated where required (LEG-06).
- Check: the analytics SDK and event calls at those points.

### MKT-07 | medium | public-pages
**The landing page answers the basics above the fold.** Who it's for, what it does, and one main call to action; pricing is easy to find if it's paid; any proof is real (LEG-07).
- Check: landing page content; reviewing the copy is MANUAL.

### MKT-08 | medium | public-pages, mobile
**Product marketing context exists.** docs/MARKETING.md covers audience, problem, positioning, main competitors, voice, and real proof.
- Check: the file exists and isn't just TODOs.

### MKT-09 | high | mobile
**Store listings are ready.** App name and subtitle (or short description) include your main keywords within the character limits; screenshots show the core value; privacy policy and support URLs are set; category and age rating are correct.
- Check: MANUAL, or store metadata files if the project uses fastlane or EAS metadata.

### MKT-10 | low | public-pages
**Launch assets are ready.** A 30 to 90 second demo video (HyperFrames can build one from HTML), a press kit with logo and screenshots, and a list of launch directories such as Product Hunt.
- Check: MANUAL.

### MKT-11 | low | public-pages
**Google Preferred Sources only if you publish regularly.** It only affects signed-in users who choose your site, in Top Stories and AI answers, and does nothing for landing pages. With a regularly updated blog or news section on your own domain or subdomain, add a plain footer link to `https://www.google.com/preferences/source?q=<your-domain>`.
- Check: N/A unless the site has a blog or news section on its own domain or subdomain.
