import { createServer } from "vite";
import { readFile, writeFile } from "node:fs/promises";
import { renderToString } from "react-dom/server";

const site = "https://yogeshsm.netlify.app/";
const image = new URL("/profilepic.jpg", site).href;
const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");

// Render the same component tree the browser hydrates. No server is deployed.
const vite = await createServer({
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
});
try {
  const { portfolio } = await vite.ssrLoadModule("/src/main.jsx");
  const { profile, language } = await vite.ssrLoadModule("/src/Language.jsx");
  const markup = renderToString(portfolio);
  const file = "dist/index.html";
  const template = await readFile(file, "utf8");
  if (!markup.includes("<h1>") || !template.includes('<div id="root"></div>'))
    throw Error("Portfolio prerender failed");
  const { title, description } = profile.ui;
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": site + "#website",
        url: site,
        name: profile.name,
        alternateName: profile.handle,
      },
      {
        "@type": "ProfilePage",
        url: site,
        name: title,
        description,
        inLanguage: language,
        isPartOf: { "@id": site + "#website" },
        mainEntity: { "@id": site + "#person" },
      },
      {
        "@type": "Person",
        "@id": site + "#person",
        name: profile.name,
        alternateName: profile.handle,
        url: site,
        image,
        jobTitle: profile.ui.frontendEngineer,
        sameAs: [profile.github, profile.blog, profile.instagram].filter(
          Boolean,
        ),
      },
    ],
  };
  const metadata = `<title>${escape(title)}</title>
 <meta name="description" content="${escape(description)}">
 <link rel="canonical" href="${site}">
 <meta name="robots" content="index,follow,max-image-preview:large">
 <meta property="og:title" content="${escape(title)}">
 <meta property="og:description" content="${escape(description)}">
 <meta property="og:type" content="profile">
 <meta property="og:url" content="${site}">
 <meta property="og:image" content="${image}">
 <meta property="og:image:alt" content="${escape(profile.name)}">
 <meta property="og:site_name" content="${escape(profile.handle)}">
 <meta name="twitter:card" content="summary">
 <script type="application/ld+json">${JSON.stringify(graph).replaceAll("<", "\\u003c")}</script>`;
  const html = template
    .replace('<html lang="en">', `<html lang="${language}">`)
    .replace(/<title>.*?<\/title>/s, () => metadata)
    .replace(
      '<div id="root"></div>',
      () => '<div id="root">' + markup + "</div>",
    );
  await Promise.all([
    writeFile(file, html),
    writeFile(
      "dist/robots.txt",
      `User-agent: *\nAllow: /\nSitemap: ${site}sitemap.xml\n`,
    ),
    writeFile(
      "dist/sitemap.xml",
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site}</loc></url></urlset>\n`,
    ),
  ]);
} finally {
  await vite.close();
}
