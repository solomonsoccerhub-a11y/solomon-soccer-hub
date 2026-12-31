import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY, STORAGE_BUCKET } from "./config.js";
import { escapeHtml, formatDate } from "./helpers.js";

const $ = id => document.getElementById(id);
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_ANON_KEY.startsWith("PASTE_");
if (!configured) {
  $("login-message").textContent = "Setup needed: add your Supabase URL and anon key to config.js first.";
} else {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  let currentImage = "";
  let selectedFile = null;

  async function showSession() {
    const {data:{session}} = await supabase.auth.getSession();
    $("login-panel").hidden = !!session;
    $("dashboard").hidden = !session;
    if (session) loadStories();
  }
  await showSession();
  supabase.auth.onAuthStateChange((_event, _session) => showSession());

  $("login-form").addEventListener("submit", async e => {
    e.preventDefault();
    $("login-message").textContent = "Signing in…";
    const {error} = await supabase.auth.signInWithPassword({email:$("email").value,password:$("password").value});
    $("login-message").textContent = error ? error.message : "";
  });
  $("logout-btn").addEventListener("click", async () => { await supabase.auth.signOut(); resetForm(); });
  $("photo").addEventListener("change", () => {
    selectedFile = $("photo").files[0] || null;
    if (selectedFile) {
      const url = URL.createObjectURL(selectedFile);
      $("photo-preview").hidden = false;
      $("photo-preview").innerHTML = `<img src="${url}" alt="Selected photo">`;
    }
  });
  $("story-form").addEventListener("submit", async e => {
    e.preventDefault();
    $("save-message").textContent = "Saving story…";
    const id = $("story-id").value;
    let image_url = currentImage;
    try {
      if (selectedFile) {
        const ext = (selectedFile.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
        const path = `${crypto.randomUUID()}.${ext}`;
        const {error:uploadError} = await supabase.storage.from(STORAGE_BUCKET).upload(path, selectedFile, {upsert:false,contentType:selectedFile.type});
        if (uploadError) throw uploadError;
        const {data:urlData} = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
        image_url = urlData.publicUrl;
      }
      const record = {headline:$("headline").value.trim(),body:$("body").value.trim(),image_url,published_at:new Date().toISOString()};
      let result;
      if (id) result = await supabase.from("stories").update(record).eq("id",id);
      else result = await supabase.from("stories").insert(record);
      if (result.error) throw result.error;
      $("save-message").textContent = "Story published successfully.";
      resetForm();
      await loadStories();
    } catch (err) {
      $("save-message").textContent = `Could not save: ${err.message}`;
    }
  });
  $("cancel-edit").addEventListener("click", resetForm);

  async function loadStories() {
    const {data,error} = await supabase.from("stories").select("*").order("published_at",{ascending:false});
    if (error) { $("admin-stories").textContent = error.message; return; }
    $("admin-stories").innerHTML = data.length ? data.map(s => `<div class="admin-story"><div><b>${escapeHtml(s.headline)}</b><small>${formatDate(s.published_at)}</small></div><div class="admin-actions"><button class="text-btn" data-edit="${s.id}">Edit</button><button class="text-btn danger" data-delete="${s.id}">Delete</button></div></div>`).join("") : `<p class="muted">No stories published yet.</p>`;
    $("admin-stories").querySelectorAll("[data-edit]").forEach(btn => btn.addEventListener("click", () => editStory(data.find(s=>s.id===btn.dataset.edit))));
    $("admin-stories").querySelectorAll("[data-delete]").forEach(btn => btn.addEventListener("click", async () => {
      if (!confirm("Delete this story? This cannot be undone.")) return;
      const {error} = await supabase.from("stories").delete().eq("id",btn.dataset.delete);
      if (error) alert(error.message); else loadStories();
    }));
  }
  function editStory(story) {
    $("story-id").value = story.id; $("headline").value = story.headline; $("body").value = story.body;
    currentImage = story.image_url || ""; selectedFile = null; $("photo").value = "";
    $("photo-preview").hidden = !currentImage;
    $("photo-preview").innerHTML = currentImage ? `<img src="${escapeHtml(currentImage)}" alt="Current photo">` : "";
    $("editor-heading").textContent = "Edit story"; $("cancel-edit").hidden = false;
    $("story-form").scrollIntoView({behavior:"smooth"});
  }
  function resetForm() {
    $("story-form").reset(); $("story-id").value = ""; currentImage = ""; selectedFile = null;
    $("photo-preview").hidden = true; $("photo-preview").innerHTML = "";
    $("editor-heading").textContent = "Publish a story"; $("cancel-edit").hidden = true;
  }
}
