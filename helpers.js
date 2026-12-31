export function escapeHtml(value="") {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {day:"numeric",month:"long",year:"numeric"});
}
export function excerpt(value="", max=120) {
  const clean = String(value).replace(/\s+/g," ").trim();
  return escapeHtml(clean.length > max ? clean.slice(0,max).trim()+"…" : clean);
}
