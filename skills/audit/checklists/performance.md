# Performance

Measure first, then optimize. Targets for public pages (mobile, 75th percentile): LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, and a Lighthouse performance score of 90+ on mobile.

Usually automatic, so verify rather than build: minification, per-route code splitting, gzip/brotli compression, and a CDN plus load balancing on hosts like Vercel, Netlify, Cloudflare or Firebase Hosting. Add caching layers, an upload CDN or a connection pooler only when a measurement or your hosting setup calls for it.

### PERF-01 | high | web
**Performance is measured, not assumed.** Lighthouse (mobile) or PageSpeed Insights has been run on the main pages; scores and the date are in the evidence column; every failing metric has a fix planned.
- Check: MANUAL unless there's a deployed URL or a running server. With a URL and the user's OK: `npx lighthouse <url> --only-categories=performance --form-factor=mobile`.

### PERF-02 | high | database
**No N+1 queries.** No database or API calls inside loops or per-row component fetches; related data is loaded with joins, `include`/`with`, or one batched query.
- Check: `await` of database or fetch calls inside `for`, `map` or `forEach`; ORM relations loaded lazily inside loops; list items that each fetch their own data.

### PERF-03 | high | database
**Lists that can grow are paginated on the server.** Every query returning user-generated rows has a limit (cursor or page); no endpoint returns a whole table.
- Check: `select`/`findMany` without `limit`/`take`/`range`; endpoints returning arrays with no pagination parameters.

### PERF-04 | medium | database
**Columns you filter, join or sort on are indexed.** That includes foreign keys, on tables that will grow.
- Check: compare `where`, `order by` and join columns in queries with the indexes in the schema or migrations.

### PERF-05 | medium | database
**Serverless apps use pooled database connections.** On serverless or edge hosting, the app connects through the provider's pooler (Supabase pooler, Neon pooled URL, Prisma Accelerate, PgBouncer) instead of opening a direct connection per request.
- Check: hosting type and the database URL (pooler host/port). N/A for a single long-running server or when using only a provider's HTTP API (e.g. supabase-js).

### PERF-06 | medium | web
**Images are optimized.** Served as WebP/AVIF at display size through the framework's image component or an image CDN; images below the fold lazy-load; the main (LCP) image is not lazy-loaded and is prioritized.
- Check: raw `<img>` tags pointing at large files; image component usage; `loading="lazy"` or `priority` on the hero image.

### PERF-07 | medium | web
**Inputs that trigger requests are debounced.** Search, autocomplete and filter inputs wait about 300 ms and cancel stale requests.
- Check: `onChange`/`onInput` handlers that fetch directly on every keystroke.

### PERF-08 | medium | web
**Heavy or non-critical code loads later.** Rarely used heavy components (charts, editors, maps, big modals) are lazy-loaded; third-party scripts (analytics, chat widgets, ads) load `async`/`defer` or through the framework's script loader with a non-blocking strategy.
- Check: heavy libraries (charts, editors, maps, animation timelines) imported at the top level of pages that don't need them on first view; `<script>` tags without `async`/`defer`.

### PERF-09 | medium | web
**Initial JavaScript stays small.** Guideline: about 200 KB of compressed JavaScript for the main public page.
- Check: build output (e.g. Next.js "First Load JS") or a bundle analyzer if one is set up.

### PERF-10 | low | all
**No unused dependencies and no duplicate libraries.** For example, two animation, date, icon, state or HTTP libraries.
- Check: compare `package.json` dependencies with actual imports; `npx depcheck` if the user agrees.

### PERF-11 | medium | all
**Caching is deliberate.** Expensive results that are the same for everyone (slow third-party APIs, heavy aggregate queries) are cached with an explicit expiry; responses with per-user data are never stored in a shared or CDN cache (`Cache-Control: private` or `no-store`).
- Check: framework caching of user-specific data (e.g. cached GET handlers or fetches), CDN cache rules, and cache keys that leave out the user. Missing headers alone aren't a FAIL unless a shared cache can actually store the response; with no caching at all, the per-user part is N/A.

### PERF-12 | medium | web
**Loading doesn't shift the layout.** Skeletons or placeholders match the size of the final content; images and embeds have width and height or an aspect ratio.
- Check: images without dimensions; spinners that get replaced by content of a different size.

### PERF-13 | low | web
**React re-renders are handled by tooling, not guesswork.** React Compiler is on where the stack supports it; manual `useMemo`/`useCallback` only where profiling showed a problem; fast-changing state isn't held high enough to re-render whole pages on every keystroke.
- Check: React version and compiler config; context providers at the root holding fast-changing state. N/A if the project doesn't use React.

### PERF-14 | medium | mobile
**Mobile lists and images are efficient.** Long lists are virtualized (FlatList/FlashList, ListView.builder); remote images are cached; the first screen shows content within about 2 s on a mid-range phone.
- Check: `ScrollView` plus `map` over long lists; an image caching library; heavy work in the root component at startup.
