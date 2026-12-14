import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Search-engine setup, generated from shared/seo.json:
 *  - <title>, description, keywords, canonical, Open Graph and JSON-LD in index.html
 *  - a real, crawlable HTML page for each public URL (/internships/, /apply/, /track-application/)
 *    with readable content inside #root (the app replaces it as soon as it loads)
 *  - sitemap.xml and robots.txt
 * Optional build-time env: SITE_URL (custom domain), GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION.
 */
const seo = JSON.parse(readFileSync(new URL('./shared/seo.json', import.meta.url), 'utf8'));
const SITE = (process.env.SITE_URL || seo.siteUrl).replace(/\/$/, '');
const START = '<!--seo:start-->';
const END = '<!--seo:end-->';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

function head(page) {
  const url = SITE + page.path;
  const image = `${SITE}/logo.png`;
  const org = {
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: seo.brand,
    legalName: seo.legalName,
    alternateName: seo.alternateNames,
    slogan: seo.slogan,
    url: `${SITE}/`,
    logo: image,
  };
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      org,
      {
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        name: seo.siteName,
        alternateName: seo.alternateNames,
        url: `${SITE}/`,
        publisher: { '@id': `${SITE}/#organization` },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        isPartOf: { '@id': `${SITE}/#website` },
        about: { '@id': `${SITE}/#organization` },
        inLanguage: 'en-IN',
      },
      ...(page.path === '/'
        ? []
        : [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Pay&Serve Careers', item: `${SITE}/` },
                { '@type': 'ListItem', position: 2, name: page.h1, item: url },
              ],
            },
          ]),
    ],
  };
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    `<meta name="keywords" content="${esc(seo.keywords.join(', '))}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta name="author" content="${esc(seo.legalName)}" />`,
    `<meta name="application-name" content="${esc(seo.siteName)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(seo.siteName)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta property="og:image:alt" content="${esc(seo.brand)} logo" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    process.env.GOOGLE_SITE_VERIFICATION && `<meta name="google-site-verification" content="${esc(process.env.GOOGLE_SITE_VERIFICATION)}" />`,
    process.env.BING_SITE_VERIFICATION && `<meta name="msvalidate.01" content="${esc(process.env.BING_SITE_VERIFICATION)}" />`,
    `<script type="application/ld+json">${json(ld)}</script>`,
  ].filter(Boolean);
  return `${START}\n    ${tags.join('\n    ')}\n    ${END}`;
}

function body(page) {
  const links = seo.pages
    .map((p) => `<a href="${p.path}" style="color:#2E6BF0;margin-right:18px">${esc(p.route === 'home' ? 'Careers home' : p.h1.split(' — ')[0].replace(/ and schedule.*$/, ''))}</a>`)
    .join('');
  return `${START}<div style="max-width:880px;margin:0 auto;padding:56px 24px;font-family:system-ui,sans-serif;color:#0A1A3A;line-height:1.6">
      <a href="/" style="display:inline-flex;align-items:center;gap:10px;color:inherit;text-decoration:none;font-weight:700;font-size:20px"><img src="/logo.png" alt="${esc(seo.brand)}" width="36" height="36" />${esc(seo.brand)}</a>
      <h1 style="font-size:32px;line-height:1.2;margin:28px 0 12px">${esc(page.h1)}</h1>
      ${page.body.map((p) => `<p style="margin:0 0 12px;color:#3A4D72">${esc(p)}</p>`).join('\n      ')}
      <nav aria-label="Pay&amp;Serve careers" style="margin-top:24px;font-weight:600">${links}</nav>
      <p style="margin-top:32px;font-size:13px;color:#6B7A99">${esc(seo.brand)} — ${esc(seo.slogan)}. ${esc(seo.legalName)}.</p>
    </div>${END}`;
}

const fill = (html, page) =>
  html.replace(/<!--seo-head-->|<!--seo:start-->[\s\S]*?<!--seo:end-->(?=\s*<script>)/, head(page)).replace(/<!--seo-body-->|(?<=<div id="root">)<!--seo:start-->[\s\S]*?<!--seo:end-->/, body(page));

export default function seoPlugin() {
  const home = seo.pages.find((p) => p.path === '/');
  return {
    name: 'payandserve-seo',
    transformIndexHtml: {
      order: 'pre',
      handler: (html, ctx) => {
        // Dev server: serve each SEO path with its own tags too.
        const path = ctx.originalUrl?.split(/[?#]/)[0] ?? '/';
        const page = seo.pages.find((p) => p.path === (path.endsWith('/') ? path : `${path}/`)) ?? home;
        return fill(html, page);
      },
    },
    writeBundle(opts) {
      const out = opts.dir;
      const built = readFileSync(join(out, 'index.html'), 'utf8');
      const write = (file, source) => {
        mkdirSync(join(out, file, '..'), { recursive: true });
        writeFileSync(join(out, file), source);
      };
      for (const page of seo.pages) {
        if (page.path === '/') continue;
        write(`${page.path.slice(1)}index.html`, fill(built, page));
      }
      const today = new Date().toISOString().slice(0, 10);
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${seo.pages.map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${p.path === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`;
      write('sitemap.xml', sitemap);
      write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
    },
  };
}
