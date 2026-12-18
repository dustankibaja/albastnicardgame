import { site } from "./content/site";
import template from "./two-ways.html?raw";

function attribute(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

// Preserve the existing opt-in policy for canonical URLs and social artwork.
function metadata() {
  const tags = [];
  if (site.url) {
    const home = site.url + "/";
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
      `<link rel="canonical" href="${attribute(home)}">`,
      `<meta property="og:url" content="${attribute(home)}">`,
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

const html = template.replace("<!-- site-metadata -->", metadata);

export function homeResponse(headOnly = false) {
  return new Response(headOnly ? null : html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
