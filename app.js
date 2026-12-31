import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";
import { escapeHtml, formatDate, excerpt } from "./helpers.js";

document.getElementById("year").textContent = new Date().getFullYear();
const ready = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("PASTE_");
const featured = document.getElementById("featured");
const storiesEl = document.getElementById("stories");
const empty = document.getElementById("empty-state");

if (!ready) {
  featured.innerHTML = `<div class="setup-note"><b>Website preview is ready.</b><br>Connect your Supabase project using the setup guide to display published stories.</div>`;
  storiesEl.innerHTML = "";
  empty.hidden = true;
} else {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const { data, error } = await supabase.from("stories").select("*").order("published_at", {ascending:false});
  if (error) {
    featured.innerHTML = `<div class="setup-note">Stories could not be loaded. Check your website setup.</div>`;
    storiesEl.innerHTML = "";
  } else if (!data || data.length === 0) {
    featured.innerHTML = "";
    storiesEl.innerHTML = "";
    empty.hidden = false;
  } else {
    empty.hidden = true;
    const first = data[0];
    featured.innerHTML = `<a class="feature-card" href="article.html?id=${encodeURIComponent(first.id)}">
      ${first.image_url ? `<img src="${escapeHtml(first.image_url)}" alt="">` : `<div class="image-placeholder">SOLOMON SOCCER HUB</div>`}
      <div class="feature-shade"><span class="eyebrow">FEATURED STORY</span><h2>${escapeHtml(first.headline)}</h2><p>${formatDate(first.published_at)} · ${excerpt(first.body, 130)}</p><span class="read-more">READ STORY →</span></div>
    </a>`;
    storiesEl.innerHTML = data.slice(1).map(story => `<a class="story-card" href="article.html?id=${encodeURIComponent(story.id)}">
      ${story.image_url ? `<img src="${escapeHtml(story.image_url)}" alt="">` : `<div class="image-placeholder small">SSH</div>`}
      <div class="story-card-copy"><time>${formatDate(story.published_at)}</time><h3>${escapeHtml(story.headline)}</h3><p>${excerpt(story.body, 115)}</p><span class="read-more">READ MORE →</span></div>
    </a>`).join("");
    document.getElementById("story-count").textContent = `${data.length} ${data.length === 1 ? "story" : "stories"}`;
  }
}
