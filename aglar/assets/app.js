const BTY_STUDIO_KEY = "bty5_aglar_studio_state_v4";
function loadState() {
  try { const raw = localStorage.getItem(BTY_STUDIO_KEY); if (raw) return JSON.parse(raw); } catch (e) {}
  return { studentName: "Öğrenci", classNo: "5-A", school: "M. Emin Saraç Anadolu İmam Hatip Lisesi", xp: 0, badges: [], scores: { aglar: 0, baglanti: 0, internet: 0, oyun: 0 }, history: [] };
}
function saveState(st) { try { localStorage.setItem(BTY_STUDIO_KEY, JSON.stringify(st)); } catch (e) {} renderTopState(); }
function addXP(points, badgeName, moduleKey, note) {
  const st = loadState();
  st.xp = (st.xp || 0) + points;
  if (badgeName && !st.badges.includes(badgeName)) st.badges.push(badgeName);
  if (moduleKey && st.scores[moduleKey] !== undefined) st.scores[moduleKey] = Math.min(100, (st.scores[moduleKey] || 0) + points);
  st.history.unshift({ time: new Date().toLocaleTimeString("tr-TR"), module: moduleKey || "genel", points, note: note || badgeName || "" });
  st.history = st.history.slice(0, 50);
  saveState(st);
}
function resetAllWithPin() {
  const pin = prompt("Kayıtları sıfırlamak için öğretmen şifresini girin (1234):");
  if (pin !== "1234") { alert("Hatalı şifre."); return; }
  localStorage.removeItem(BTY_STUDIO_KEY);
  renderTopState();
  location.reload();
}
function renderTopState() {
  const st = loadState();
  const xpEl = document.getElementById("top-xp");
  const userEl = document.getElementById("top-user");
  if (xpEl) xpEl.textContent = "XP: " + st.xp + " | Rozet: " + st.badges.length;
  if (userEl) userEl.textContent = (st.studentName || "Öğrenci") + " (" + (st.classNo || "5-A") + ")";
}
function speakTurkish(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = "tr-TR"; u.rate = 0.96;
  window.speechSynthesis.speak(u);
}
function stopTurkish() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }
function exportCSV() {
  const st = loadState();
  const rows = [
    ["Ogrenci", "Sinif", "Okul", "XP", "Rozetler", "Aglar", "Baglanti", "Internet", "Oyun"],
    [st.studentName, st.classNo, st.school, st.xp, (st.badges||[]).join(" / "), st.scores.aglar, st.scores.baglanti, st.scores.internet, st.scores.oyun]
  ];
  const csv = rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "bty5_3_studio_rapor.csv"; a.click(); URL.revokeObjectURL(url);
}
document.addEventListener("DOMContentLoaded", renderTopState);
