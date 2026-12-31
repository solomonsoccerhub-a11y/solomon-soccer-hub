import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";
import { escapeHtml, formatDate } from "./helpers.js";

document.getElementById("year").textContent = new Date().getFullYear();
const root = document.getElementById("article-content");
const id = new URLSearchParams(location.search).get("id");
if (!SUPABASE_URL.startsWith("https://") || SUPABASE_ANON_KEY.startsWith("PASTE_")) {
  root.innerHTML = `<div class="setup-note">Connect the website database using the setup guide to read stories.</div>`;
} else if (!id) {
  root.innerHTML = `<h1>Story not found</h1><p><a href="index.html">Return to homepage</a></p>`;
} else {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const {data: story, error} = await supabase.from("stories").select("*").eq("id", id).single();
  if (error || !story) root.innerHTML = `<h1>Story not found</h1><p><a href="index.html">Return to homepage</a></p>`;
  else {
    document.title = `${story.headline} | Solomon Soccer Hub`;
    root.innerHTML = `<div class="eyebrow">SOLOMON SOCCER HUB</div><h1 class="article-title">${escapeHtml(story.headline)}</h1><div class="article-meta">${formatDate(story.published_at)} · SOLOMON SOCCER HUB</div>
      ${story.image_url ? `<img class="article-hero" src="${escapeHtml(story.image_url)}" alt="">` : ""}
      <div class="article-body">${escapeHtml(story.body).replace(/\n/g, "<br><br>")}</div>
      <div class="share-row"><button id="share-btn" class="primary-btn">Share story</button><button id="copy-btn" class="secondary-btn">Copy story link</button><span id="share-message" class="muted"></span></div>`;
    document.getElementById("share-btn").addEventListener("click", async () => {
      const shareData = {title: story.headline, text: story.headline, url: location.href};
      if (navigator.share) { try { await navigator.share(shareData); } catch (_) {} }
      else window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(location.href)}`, "_blank", "noopener");
    });
    document.getElementById("copy-btn").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(location.href); document.getElementById("share-message").textContent = "Link copied."; }
      catch (_) { document.getElementById("share-message").textContent = location.href; }
    });
  }
}
