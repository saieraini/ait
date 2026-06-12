# TechPulse — Complete Deployment Guide

## Table of Contents

1. [Project Structure](#1-project-structure)
1. [Creating a GitHub Repository](#2-creating-a-github-repository)
1. [Uploading the Site](#3-uploading-the-site)
1. [Enabling GitHub Pages](#4-enabling-github-pages)
1. [Custom Domain Setup](#5-custom-domain-setup)
1. [Setting Up GitHub Authentication](#6-setting-up-github-authentication)
1. [Publishing Your First Article](#7-publishing-your-first-article)
1. [Editing an Article](#8-editing-an-article)
1. [Deleting an Article](#9-deleting-an-article)
1. [Adding Google Analytics](#10-adding-google-analytics)
1. [Applying for Google AdSense](#11-applying-for-google-adsense)
1. [Replacing AdSense Placeholders](#12-replacing-adsense-placeholders)
1. [SEO Best Practices](#13-seo-best-practices)
1. [Updating the Sitemap](#14-updating-the-sitemap)
1. [Long-Term Scaling Strategy](#15-long-term-scaling-strategy)
1. [Daily Workflow Summary](#16-daily-workflow-summary)
1. [Troubleshooting](#17-troubleshooting)

-----

## 1. Project Structure

After deployment, your repository should look exactly like this:

```
your-repo/
├── index.html
├── article.html
├── admin.html
├── about.html
├── privacy.html
├── 404.html
├── robots.txt
├── sitemap.xml
│
├── content/
│   └── articles/
│       ├── index.json               ← Article registry (auto-updated by admin)
│       ├── gpt-5-complete-review.md
│       ├── best-coding-ai-tools-2026.md
│       └── how-to-self-host-llm-beginners-guide.md
│
├── js/
│   ├── articles.js
│   ├── theme.js
│   ├── github.js
│   └── search.js
│
├── css/
│   └── custom.css
│
└── images/
    └── (your images here)
```

**Every file must be at the root of the repository** — not inside a subfolder.
GitHub Pages serves from the root (or `/docs`, but root is simpler).

-----

## 2. Creating a GitHub Repository

1. Go to [github.com](https://github.com) and sign in (or create a free account).
1. Click the **+** icon → **New repository**.
1. Repository name: `techpulse` (or any name you prefer).
1. Set visibility to **Public** (required for free GitHub Pages).
1. Do **not** initialize with README (you’ll upload files directly).
1. Click **Create repository**.

> **Free GitHub Pages requires a public repository.**
> Private repos need GitHub Pro ($4/month).

-----

## 3. Uploading the Site

### Option A — GitHub Web UI (easiest for first upload)

1. Open your new empty repository on GitHub.
1. Click **uploading an existing file** link.
1. Drag and drop ALL your project files and folders.
1. GitHub will preserve the folder structure automatically.
1. Scroll down → add commit message: `Initial site deployment`
1. Click **Commit changes**.

### Option B — Git CLI (recommended for ongoing use)

```bash
# Clone the empty repository
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd YOUR_REPO

# Copy all TechPulse files into this directory
# (copy index.html, admin.html, all folders, etc.)

# Stage everything
git add .

# Commit
git commit -m "Initial TechPulse deployment"

# Push to GitHub
git push origin main
```

-----

## 4. Enabling GitHub Pages

1. Go to your repository on GitHub.
1. Click **Settings** (top tab).
1. In the left sidebar, click **Pages**.
1. Under **Source**, select:
- Branch: `main`
- Folder: `/ (root)`
1. Click **Save**.
1. Wait 1–3 minutes.
1. GitHub will show: `Your site is published at https://YOUR_USERNAME.github.io/YOUR_REPO/`

> ⚠️ **Important:** If your site is at a subdirectory (e.g., `username.github.io/techpulse/`), all internal links starting with `/` will break.
> 
> **Fix:** Either use a custom domain (section 5), or use a **User/Organization Pages** repo named `YOUR_USERNAME.github.io` — this serves from root with no subdirectory.

### Recommended: User Pages repo

1. Create a repository named exactly: `YOUR_USERNAME.github.io`
1. Upload files there.
1. Your site is live at `https://YOUR_USERNAME.github.io/` — no subdirectory.

-----

## 5. Custom Domain Setup

A custom domain (e.g., `techpulse.io`) removes the GitHub subdirectory problem and looks professional.

### Step 1 — Add CNAME file

Create a file named `CNAME` (no extension) in your repository root:

```
yourdomain.com
```

### Step 2 — Configure DNS

At your domain registrar (Namecheap, Cloudflare, GoDaddy, etc.), add these DNS records:

**For apex domain (yourdomain.com):**

|Type|Name|Value          |
|----|----|---------------|
|A   |@   |185.199.108.153|
|A   |@   |185.199.109.153|
|A   |@   |185.199.110.153|
|A   |@   |185.199.111.153|

**For www subdomain:**

|Type |Name|Value                  |
|-----|----|-----------------------|
|CNAME|www |YOUR_USERNAME.github.io|

### Step 3 — Configure GitHub Pages

1. Repository → Settings → Pages
1. Under **Custom domain**, enter: `yourdomain.com`
1. Check **Enforce HTTPS** (free SSL certificate from Let’s Encrypt)
1. Wait up to 24 hours for DNS propagation.

### Step 4 — Update site references

Search and replace `yourdomain.com` in:

- `index.html` (canonical, OG tags)
- `article.html` (canonical, OG tags)
- `about.html`
- `privacy.html`
- `robots.txt` (sitemap URL)
- `sitemap.xml` (all `<loc>` entries)

-----

## 6. Setting Up GitHub Authentication

The admin dashboard publishes articles via the GitHub API using a Personal Access Token (PAT).

### Step 1 — Create a Fine-Grained PAT

1. GitHub → Click your avatar → **Settings**
1. Left sidebar → **Developer settings** (bottom)
1. **Personal access tokens** → **Fine-grained tokens**
1. Click **Generate new token**

**Configure the token:**

- **Token name:** `TechPulse Admin`
- **Expiration:** 90 days (renew periodically) or custom
- **Resource owner:** Your username
- **Repository access:** Only select repositories → choose your TechPulse repo
- **Permissions:**
  - Repository permissions → **Contents** → **Read and Write**
  - Everything else: No access

1. Click **Generate token**
1. **Copy the token immediately** — you cannot see it again.

### Step 2 — Enter token in Admin Dashboard

1. Open `https://yourdomain.com/admin.html`
1. Log in with password (default: `techpulse2026`)
1. Go to **Settings** tab
1. Enter:
- Repository: `YOUR_USERNAME/YOUR_REPO`
- Branch: `main`
- Token: paste your PAT
1. Click **Save & Connect**
1. Click **Test Connection** to verify

> **Security:** The token is stored in `sessionStorage` and cleared when you close the tab.
> Never commit the token to your repository.

### Step 3 — Change the admin password

1. In Settings tab → Change Admin Password
1. Enter your new password
1. Click **Generate Hash**
1. Copy the hash string
1. Open `admin.html` in a text editor
1. Find the line: `const ADMIN_PASSWORD_HASH = '...'`
1. Replace the hash with your new one
1. Save and commit the file to GitHub

-----

## 7. Publishing Your First Article

### Full workflow:

**Step 1 — Generate article with Claude**

Use this prompt template in Claude:

```
Write a detailed technology article about [TOPIC].

Format as Markdown with front matter. Include:
- A compelling headline
- 800-1500 words
- Subheadings (##)
- At least one code block or table if relevant
- A natural conclusion

Topic: [YOUR TOPIC]
Category: [AI / Software / Gadgets / Reviews / Comparisons / Tutorials / News]
```

**Step 2 — Open Admin Dashboard**

Navigate to `https://yourdomain.com/admin.html` and log in.

**Step 3 — Fill in article details**

Click **New Article** and complete:

- Title
- Slug (auto-generated from title)
- Description (150–160 chars for SEO)
- Category
- Featured Image URL (use Unsplash: `https://images.unsplash.com/photo-ID?w=800&q=80`)
- Keywords
- SEO Title + Description
- Rating / Pros / Cons (for review articles)

**Step 4 — Paste Markdown content**

Paste the Claude-generated Markdown into the content editor.
The live preview on the right updates instantly.

**Step 5 — Review**

- Check the live preview looks correct
- Review the Google SEO preview
- Verify the featured image loads

**Step 6 — Publish**

Click **Publish to GitHub →**

The admin dashboard will:

1. Create `content/articles/YOUR-SLUG.md` on GitHub
1. Update `content/articles/index.json`
1. GitHub Pages rebuilds automatically (~60 seconds)

**Step 7 — Verify**

After ~1 minute, visit `https://yourdomain.com/article.html?slug=YOUR-SLUG` to confirm.

**Step 8 — Update sitemap**

Add the new article URL to `sitemap.xml` (see section 14).

-----

## 8. Editing an Article

1. Open Admin Dashboard → **Articles** tab
1. Find the article → click the ✏️ edit button
1. The editor loads with the current content (fetched from GitHub if connected)
1. Make your changes
1. Click **Publish to GitHub →**

The article file is updated with a new commit. GitHub Pages redeploys automatically.

-----

## 9. Deleting an Article

1. Open Admin Dashboard → **Articles** tab
1. Find the article → click the 🗑️ delete button
1. Confirm the deletion dialog
1. The admin dashboard:
- Deletes the `.md` file from GitHub
- Removes the entry from `index.json`
1. Also remove the URL from `sitemap.xml` manually

> **Note:** Search engines may have already indexed the article. After deletion, the URL returns a 404. This is fine — Google will eventually de-index it.

-----

## 10. Adding Google Analytics

**Step 1 — Create a GA4 property**

1. Go to [analytics.google.com](https://analytics.google.com)
1. Click **Admin** → **Create Property**
1. Enter your site name, URL, and timezone
1. Choose **Web** as the platform
1. Copy your **Measurement ID** (format: `G-XXXXXXXXXX`)

**Step 2 — Add to all pages**

In each HTML file (`index.html`, `article.html`, `about.html`, `privacy.html`, `404.html`), find the Google Analytics comment block and replace it:

```html
<!-- GOOGLE ANALYTICS START -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
<!-- GOOGLE ANALYTICS END -->
```

Replace `G-XXXXXXXXXX` with your real Measurement ID.

**Step 3 — Verify**

1. Visit your site
1. In Google Analytics → **Realtime** → confirm active users

-----

## 11. Applying for Google AdSense

AdSense requires your site to have real content before approval.

**Prerequisites before applying:**

- At least 20–30 published articles
- Original, high-quality content (no AI spam)
- Privacy Policy page (✅ already included)
- About page (✅ already included)
- Site live on a custom domain for at least 2–4 weeks
- Consistent publishing history

**Application steps:**

1. Go to [adsense.google.com](https://adsense.google.com)
1. Sign in with your Google account
1. Add your site URL
1. Paste the AdSense verification code in the `<head>` of your `index.html`
1. Submit and wait for review (usually 2–4 weeks)

**During review:**

- Keep publishing new articles
- Do not click your own ads (ever)
- Ensure your Privacy Policy mentions AdSense (✅ already done)

-----

## 12. Replacing AdSense Placeholders

Once approved, replace each placeholder in the HTML files:

**Find comments like:**

```html
<!-- ADSENSE HEADER -->
<div class="ad-placeholder ad-placeholder-leaderboard ...">
  ...placeholder content...
</div>
<!-- /ADSENSE HEADER -->
```

**Replace the inner div with your real AdSense code:**

```html
<!-- ADSENSE HEADER -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
<ins class="adsbygoogle"
     style="display:block"
     data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
     data-ad-slot="XXXXXXXXXX"
     data-ad-format="auto"
     data-full-width-responsive="true"></ins>
<script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
<!-- /ADSENSE HEADER -->
```

Placeholders are in:

- `index.html` — Header leaderboard, content ad, sidebar (×2), footer
- `article.html` — Header, top banner, mid-content, sidebar (×2), bottom banner, footer
- `about.html` — Footer
- `privacy.html` — None (not recommended for legal pages)

-----

## 13. SEO Best Practices

### Content SEO

- **Publish consistently** — 5 articles/week signals freshness to Google
- **Target long-tail keywords** — “how to self-host llama3 on mac m3” beats “AI”
- **Article length** — Aim for 1,000–2,000 words for competitive topics
- **Internal linking** — Link between related articles in the body text
- **Update old articles** — Refresh content and update the `date` in front matter

### Technical SEO (already handled)

- ✅ Dynamic `<title>` and `<meta description>` per article
- ✅ Open Graph and Twitter Card tags
- ✅ Schema.org Article JSON-LD structured data
- ✅ Canonical URLs
- ✅ robots.txt
- ✅ sitemap.xml
- ✅ Fast loading (no server, CDN delivery via GitHub Pages)
- ✅ Mobile-responsive

### Image SEO

- Always fill in the `featuredImage` field in front matter
- Use descriptive `alt` text (the article title is used automatically)
- Use Unsplash or host images in `/images/` folder

### URL Structure

Current URL format: `/article.html?slug=article-title`

This is functional but not ideal. For best SEO, consider eventually migrating to clean URLs like `/article-title/` using a static site generator — but this requires a redesign. The current structure works well until you have 1,000+ articles.

-----

## 14. Updating the Sitemap

### After every new article:

1. Open `sitemap.xml`
1. Add a new `<url>` block before the `<!-- ADD NEW ARTICLES -->` comment:

```xml
<url>
  <loc>https://yourdomain.com/article.html?slug=YOUR-ARTICLE-SLUG</loc>
  <lastmod>2026-06-05</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.8</priority>
  <image:image>
    <image:loc>https://your-image-url.jpg</image:loc>
    <image:title>Your Article Title</image:title>
  </image:image>
</url>
```

1. Commit and push the updated `sitemap.xml`

### Ping Google (optional but helpful):

After adding 10+ new articles, notify Google:

```
https://www.google.com/ping?sitemap=https://yourdomain.com/sitemap.xml
```

Just paste this URL in your browser.

### Google Search Console:

1. Go to [search.google.com/search-console](https://search.google.com/search-console)
1. Add your property
1. Verify ownership (HTML file method is easiest with GitHub Pages)
1. Go to **Sitemaps** → enter `sitemap.xml` → Submit
1. Monitor **Coverage** for indexing errors

-----

## 15. Long-Term Scaling Strategy

### 0–100 articles

The current architecture handles this perfectly. `index.json` stays small, page loads are fast, no changes needed.

### 100–1,000 articles

- `index.json` grows but remains fast (JSON files up to ~500KB load in milliseconds)
- Consider adding pagination to the homepage (the `Load More` button already handles this)
- Consider splitting `index.json` into per-category index files for faster category filtering

### 1,000–10,000 articles

At this scale, consider:

- **Paginated index files**: `index-page-1.json`, `index-page-2.json` etc., with a master index of indexes
- **Category-specific indexes**: `index-ai.json`, `index-software.json` etc.
- **Static site generator migration**: Jekyll, Hugo, or Eleventy can generate all pages at build time, giving you true static URLs and better SEO — while still hosting free on GitHub Pages
- **Cloudflare Pages**: Free alternative to GitHub Pages with better performance and more build options

### Monetization scaling

1. **Phase 1** (0–10K monthly visitors): Google AdSense
1. **Phase 2** (10K–100K monthly visitors): Add Amazon affiliate links to review articles
1. **Phase 3** (100K+ monthly visitors): Direct ad sales, sponsored content (clearly labeled), newsletter monetization
1. **Phase 4** (500K+ monthly visitors): Paid newsletter tier, online courses, consulting

-----

## 16. Daily Workflow Summary

```
Every day (5 articles target):

1. Open Claude → generate article with detailed prompt
2. Review and edit the output
3. Open admin.html → New Article
4. Fill in metadata (title, slug, description, category, image, keywords)
5. Paste Markdown content
6. Check live preview and SEO preview
7. Click Publish to GitHub
8. Verify article loads correctly on site
9. Add URL to sitemap.xml
10. Share on social media (optional)
```

**Time estimate per article:** 15–25 minutes once the workflow is smooth.
**At 5 articles/day:** ~2 hours of work per day, 150 articles/month.

-----

## 17. Troubleshooting

### Site shows 404 after enabling GitHub Pages

- Wait 5 minutes — first deployment takes time
- Ensure your files are in the repository root, not a subfolder
- Check Settings → Pages shows “Your site is published”

### Articles not loading on homepage

- Check browser console for errors (F12 → Console)
- Verify `content/articles/index.json` exists in the repo
- Ensure `index.json` is valid JSON (paste into [jsonlint.com](https://jsonlint.com))
- Check that article `status` is `"published"` not `"draft"`

### Admin dashboard GitHub publish fails

- Verify your PAT hasn’t expired (GitHub → Settings → Developer Settings → Tokens)
- Confirm the token has **Contents: Read and Write** permission
- Check the repository name format is exactly `username/reponame`
- Try clicking **Test Connection** in Settings to diagnose

### Dark mode flashing on load

- Ensure the flash-prevention script is the **very first** `<script>` tag in `<head>` — before all stylesheets
- This is already correctly placed in all provided HTML files

### Images not loading

- Unsplash URLs require a valid photo ID — test URLs in browser first
- If self-hosting images, ensure they’re committed to the `/images/` folder in the repo
- Check browser console for 404 errors on image URLs

### Google Analytics not tracking

- Confirm you replaced `G-XXXXXXXXXX` with your real Measurement ID in ALL pages
- Check browser console for script errors
- Use GA4 Realtime view to verify — it updates within seconds
- Ensure you’re not blocking analytics with an ad blocker (test in incognito)

### AdSense not showing ads

- Ads take 24–48 hours to appear after code is placed
- Ensure your site has the AdSense auto-ads script in `<head>`
- Check AdSense dashboard for policy violations or site review status
- Ads don’t show to the site owner logged into AdSense — test in incognito

-----

*TechPulse Deployment Guide — Version 1.0 — June 2026*