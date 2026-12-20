import { site } from "./content/site";
import template from "./two-ways.html?raw";
import shopTemplate from "./shop.html?raw";

function attribute(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

// Preserve the existing opt-in policy for canonical URLs and social artwork.
function metadata(path: "/" | "/shop") {
  const tags = [];
  if (site.url) {
    const home = site.url + "/";
    const canonical = site.url + path;
    const structured = {
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "Organization", "@id": home + "#org", name: site.name, url: home },
        {
          "@type": "WebSite", "@id": home + "#website", name: site.name, url: home,
          inLanguage: ["en", "sw"], publisher: { "@id": home + "#org" },
        },
      ],
    };
    tags.push(
      `<link rel="canonical" href="${attribute(canonical)}">`,
      `<meta property="og:url" content="${attribute(canonical)}">`,
      `<script type="application/ld+json">${JSON.stringify(structured).replaceAll("<", "\\u003c")}</script>`,
    );
  }
  if (site.url && site.ogImage) {
    const image = attribute(site.url + site.ogImage.path);
    tags.push(
      `<meta property="og:image" content="${image}">`,
      `<meta property="og:image:width" content="${site.ogImage.width}">`,
      `<meta property="og:image:height" content="${site.ogImage.height}">`,
      `<meta property="og:image:alt" content="${attribute(site.ogImage.alt)}">`,
      `<meta name="twitter:image" content="${image}">`,
      '<meta name="twitter:card" content="summary_large_image">',
    );
  } else {
    tags.push('<meta name="twitter:card" content="summary">');
  }
  return tags.join("\n");
}

const html = template.replace("<!-- site-metadata -->", () => metadata("/"));

const shop = shopTemplate.replace("<!-- site-metadata -->", () => metadata("/shop"));

export function homeResponse(headOnly = false) {
  return pageResponse(html, headOnly);
}

export function shopResponse(headOnly = false) {
  return pageResponse(shop, headOnly);
}

function pageResponse(document: string, headOnly: boolean) {
  return new Response(headOnly ? null : document, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
