# 08 — QA & Deploy

## Device / browser matrix
| Viewport | Device class |
|---|---|
| 360×740, 390×844 | Android / iPhone (primary mobile) |
| 768×1024, 820×1180 | Tablet portrait |
| 1024×768 | Tablet landscape / small laptop (pin threshold) |
| 1440×900, 1920×1080 | Desktop |
Browsers: Chrome, Safari (iOS + macOS), Firefox, Edge. Test touch emulation and real devices when possible.

## Test passes
1. Visual: screenshots per section per viewport → `docs/qa/`.
2. Motion: scroll up/down/fast/slow, jump via nav, resize mid-scroll, orientation change, back/forward.
3. Reduced motion: OS setting on; verify no pin/scrub/marquee and all content visible.
4. Keyboard: Tab through entire page; menu open/close; skip link.
5. Slow network + CPU throttle: no stuck-hidden content.
6. Lighthouse + axe.

## Deploy (Vercel; Netlify also fine)
1. Push to GitHub, import in Vercel, framework Next.js, Node ≥ 20.
2. Configure production environment variables in Vercel Project Settings → Environment Variables (never commit values; see `.env.example` for the full list):
   - **Core & ISR**: `DATA_SOURCE=mongodb`, `MONGODB_URI`, `NEXT_PUBLIC_APP_URL=https://nafisbd.com`, `REVALIDATE_SECRET`, `CRON_SECRET`, `SOCIAL_API_KEY`
   - **Gemini AI**: `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_REPLY_MODEL` (optional: `ENABLE_AI_IMAGE`, `GEMINI_IMAGE_MODEL`)
   - **Meta / Facebook Automation**: `FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN`, `FB_VERIFY_TOKEN`
   - **Cloudflare R2 CDN**: `NEXT_PUBLIC_CLOUDFLARE_CDN_URL`, `CLOUDFLARE_R2_ENDPOINT`, `CLOUDFLARE_R2_BUCKET_NAME`, `CLOUDFLARE_R2_ACCESS_KEY_ID`, `CLOUDFLARE_R2_SECRET_ACCESS_KEY`
   - **SMTP (`/api/hire`)**: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `HIRE_EMAIL_RECIPIENT`
   - **Important before deactivating the old Vercel project**: disable or remove the `0 6 * * *` cron on the old project at cut-over so both deployments do not trigger `/api/cron/daily-blog` simultaneously.
3. Set production domain `nafisbd.com` (and `www.nafisbd.com` → `nafisbd.com`); keep `*.nafisbd.com` project subdomains (`blogx.nafisbd.com`, `travelbangladesh.nafisbd.com`, `homez.nafisbd.com`, `airbnb.nafisbd.com`, `envobyte.nafisbd.com`) untouched in DNS — they host the live demo projects.
4. Preview deploy per branch; verify `/`, `/projects`, `/projects/comboblocks`, `/blog`, `/privacy-policy`, `/terms`, `/data-deletion`, `/sitemap.xml`, and `/robots.txt` on the Vercel preview URL before DNS cut-over.
5. **Rollback plan**:
   - Keep the previous Vercel project / deployment active and pinned as the fallback target.
   - If any post-cut-over regression occurs, either use **Vercel Instant Rollback** to promote the previous production deployment in < 10 seconds, or repoint the apex/CNAME record back to the legacy deployment while diagnosing.
   - Because v3 performs **zero** database writes or schema migrations against MongoDB Atlas, rolling back requires zero database restoration.
6. **Post-deploy smoke test**:
   - Check HTTP `200` on `/`, `/projects`, `/projects/comboblocks`, `/blog`, `/privacy-policy`, `/terms`, `/data-deletion`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`.
   - Check HTTP `200` on `GET /api/blog?limit=2` and `GET /api/chat`; check Meta Webhook verification handshake (`GET /api/webhook/facebook?hub.mode=subscribe&hub.verify_token=$FB_VERIFY_TOKEN&hub.challenge=ok` → `200 ok`) and confirm Vercel Cron registers `/api/cron/daily-blog` (`0 6 * * *`) from `vercel.json`.
   - Check HTTP `308` permanent redirects on `/privacy` → `/privacy-policy` and `/terms-of-service` → `/terms`.
   - Test on-demand ISR webhook: `curl -X POST https://nafisbd.com/api/revalidate -H "x-revalidate-secret: $REVALIDATE_SECRET"`.
   - Submit `https://nafisbd.com/sitemap.xml` in Google Search Console and validate OG preview (`1200×630`) + Rich Results (`Person`, `WebSite`, `TechArticle`, `CreativeWork`).
