
function escapeHTML(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default async (request) => {
  const userAgent = request.headers.get("user-agent") || "";

  const isCrawler =
    /facebookexternalhit|facebot|twitterbot|linkedinbot|whatsapp|telegrambot/i
      .test(userAgent);

  if (!isCrawler) return;

  const url = new URL(request.url);
  const id = url.searchParams.get("id");

  if (!id) return;

  const supabaseURL = Netlify.env.get("SUPABASE_URL");
  const supabaseKey = Netlify.env.get("SUPABASE_ANON_KEY");

  if (!supabaseURL || !supabaseKey) return;

  try {
    const apiURL = new URL("/rest/v1/stories", supabaseURL);

    apiURL.searchParams.set(
      "select",
      "headline,body,image_url,published_at"
    );
    apiURL.searchParams.set("id", `eq.${id}`);

    const result = await fetch(apiURL, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`
      }
    });

    if (!result.ok) return;

    const stories = await result.json();
    const story = stories[0];

    if (!story) return;

    const title = escapeHTML(story.headline);
    const description = escapeHTML(
      String(story.body || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 180)
    );

    const image = escapeHTML(
      story.image_url ||
      "https://solomon-soccer-hub.netlify.app/logo.png"
    );

    const pageURL = escapeHTML(url.href);

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | Solomon Soccer Hub</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${pageURL}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Solomon Soccer Hub">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:url" content="${pageURL}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
</head>
<body>
<h1>${title}</h1>
<p>${description}</p>
<a href="${pageURL}">Read the full story</a>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-cache"
      }
    });

  } catch (error) {
    console.error("Facebook preview error:", error);
    return;
  }
};

export const config = {
  path: "/article.html"
};
