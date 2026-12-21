const KEY = "my_command_solo_v1";

const demoData = {
  study: [
    { id: 1, subject: "الفيزياء", hours: 2.5, topic: "مراجعة القوانين والمسائل" },
    { id: 2, subject: "JavaScript", hours: 3.0, topic: "Firebase وواجهات تفاعلية" },
    { id: 3, subject: "الأمن السيبراني", hours: 1.5, topic: "أساسيات حماية الحسابات" }
  ],
  projects: [
    { id: 1, name: "mozakarty", stack: "HTML, CSS, JS, Firebase", status: "مرفوع", url: "https://215meromemo-dev.github.io/CARLOxM10" },
    { id: 2, name: "Sensitivity Finder", stack: "HTML, CSS, JS", status: "نشط", url: "" }
  ],
  matches: [
    { id: 1, game: "eFootball", outcome: "win", details: "3-1 Quick Counter" },
    { id: 2, game: "PUBG Mobile", outcome: "win", details: "Top 3 Livik" }
  ],
  security: [
    { id: 1, title: "تفعيل التحقق بخطوتين (2FA)", level: "تم التأمين" },
    { id: 2, title: "تجاهل رابط يطلب صلاحية الكاميرا", level: "تحذير" }
  ],
  journal: [
    { id: 1, title: "خطة الأسبوع", body: "التركيز على إنهاء مشروع شخصي واحد بجودة عالية + مراجعة المواد." }
  ]
};

const emptyData = { study: [], projects: [], matches: [], security: [], journal: [] };

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(demoData);
    return { ...structuredClone(emptyData), ...JSON.parse(raw) };
  } catch (_) {
    return structuredClone(demoData);
  }
}

function saveState(msg = "") {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (_) {}
  if (msg) document.getElementById("backupFeedback").textContent = msg;
  renderAll();
}

let state = loadState();

// التنقل
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`sec-${btn.dataset.section}`).classList.add("active");
  });
});

// مؤقت التركيز
let timerSeconds = 25 * 60;
let timerInterval = null;
const timerDisplay = document.getElementById("timerDisplay");
const timerModeLabel = document.getElementById("timerModeLabel");

function paintTimer() {
  const m = String(Math.floor(timerSeconds / 60)).padStart(2, "0");
  const s = String(timerSeconds % 60).padStart(2, "0");
  timerDisplay.textContent = `${m}:${s}`;
}

document.getElementById("timerMinutesSelect").addEventListener("change", (e) => {
  if (timerInterval) return;
  timerSeconds = Number(e.target.value) * 60;
  paintTimer();
});

document.getElementById("timerToggleBtn").addEventListener("click", (e) => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    e.target.textContent = "استئناف";
    timerModeLabel.textContent = "متوقف";
  } else {
    timerModeLabel.textContent = "تركيز جاري";
    e.target.textContent = "إيقاف";
    timerInterval = setInterval(() => {
      if (timerSeconds > 0) {
        timerSeconds--;
        paintTimer();
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        e.target.textContent = "ابدأ";
        timerModeLabel.textContent = "اكتملت الجلسة!";
      }
    }, 1000);
  }
});

document.getElementById("timerResetBtn").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  document.getElementById("timerToggleBtn").textContent = "ابدأ";
  timerModeLabel.textContent = "جاهز";
  timerSeconds = Number(document.getElementById("timerMinutesSelect").value) * 60;
  paintTimer();
});

document.getElementById("timerLogBtn").addEventListener("click", () => {
  const mins = Number(document.getElementById("timerMinutesSelect").value);
  const subj = document.getElementById("timerSubjectInput").value.trim() || "جلسة تركيز";
  state.study.unshift({ id: Date.now(), subject: subj, hours: Number((mins / 60).toFixed(2)), topic: "مسجلة من المؤقت" });
  saveState("تم تسجيل الجلسة في قسم المذاكرة.");
});

// تصدير واستيراد JSON
document.getElementById("exportJsonBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "my-command-solo-backup.json";
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById("backupFeedback").textContent = "تم تصدير النسخة الاحتياطية JSON.";
});

document.getElementById("importJsonInput").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    state = { ...structuredClone(emptyData), ...parsed };
    saveState("تم استيراد بياناتك بنجاح.");
  } catch (_) {
    document.getElementById("backupFeedback").textContent = "ملف JSON غير صالح.";
  }
});

document.getElementById("seedDemoBtn").addEventListener("click", () => {
  state = structuredClone(demoData);
  saveState("تم تحميل بيانات تجريبية.");
});

document.getElementById("wipeAllBtn").addEventListener("click", () => {
  state = structuredClone(emptyData);
  saveState("تم مسح كل البيانات المحلية.");
});

// النماذج
document.getElementById("studyForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const subject = document.getElementById("studySubject").value.trim();
  const hours = Number(document.getElementById("studyHours").value) || 1;
  const topic = document.getElementById("studyTopic").value.trim();
  if (!subject) return;
  state.study.unshift({ id: Date.now(), subject, hours, topic });
  e.target.reset();
  saveState();
});

document.getElementById("projectForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("projName").value.trim();
  const stack = document.getElementById("projStack").value.trim();
  const status = document.getElementById("projStatus").value;
  const url = document.getElementById("projUrl").value.trim();
  if (!name) return;
  state.projects.unshift({ id: Date.now(), name, stack, status, url });
  e.target.reset();
  saveState();
});

document.getElementById("matchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const game = document.getElementById("matchGame").value;
  const outcome = document.getElementById("matchOutcome").value;
  const details = document.getElementById("matchDetails").value.trim();
  if (!details) return;
  state.matches.unshift({ id: Date.now(), game, outcome, details });
  e.target.reset();
  saveState();
});

document.getElementById("secForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("secTitle").value.trim();
  const level = document.getElementById("secLevel").value;
  if (!title) return;
  state.security.unshift({ id: Date.now(), title, level });
  e.target.reset();
  saveState();
});

document.getElementById("journalForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("journalTitle").value.trim();
  const body = document.getElementById("journalBody").value.trim();
  if (!title) return;
  state.journal.unshift({ id: Date.now(), title, body });
  e.target.reset();
  saveState();
});

// فاحص كلمة المرور
document.getElementById("pwCheckInput").addEventListener("input", (e) => {
  const v = e.target.value;
  let score = 0;
  if (v.length >= 8) score += 25;
  if (v.length >= 12) score += 20;
  if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score += 20;
  if (/[0-9]/.test(v)) score += 15;
  if (/[^A-Za-z0-9]/.test(v)) score += 20;
  document.getElementById("pwMeterFill").style.width = `${score}%`;
  const fb = document.getElementById("pwFeedback");
  if (!v) fb.textContent = "أدخل كلمة مرور لمعرفة تقييمها.";
  else if (score >= 80) fb.textContent = "قوية جداً ومناسبة للحسابات المهمة.";
  else if (score >= 50) fb.textContent = "متوسطة — أضف طولاً أكبر أو رموزاً.";
  else fb.textContent = "ضعيفة — يُنصح بتغييرها.";
});

function renderAll() {
  const totalHours = state.study.reduce((sum, s) => sum + (Number(s.hours) || 0), 0);
  const wins = state.matches.filter((m) => m.outcome === "win").length;
  const winRate = state.matches.length ? Math.round((wins / state.matches.length) * 100) : 0;

  document.getElementById("kpiStudyHours").textContent = `${totalHours.toFixed(1)}h`;
  document.getElementById("kpiProjects").textContent = state.projects.length;
  document.getElementById("kpiMatches").textContent = state.matches.length;
  document.getElementById("kpiWinRate").textContent = `${winRate}%`;
  document.getElementById("kpiSecurity").textContent = state.security.length;

  // المذاكرة
  const bySub = {};
  state.study.forEach((s) => { bySub[s.subject] = (bySub[s.subject] || 0) + (Number(s.hours) || 0); });
  const maxH = Math.max(1, ...Object.values(bySub));
  document.getElementById("studyBreakdown").innerHTML = Object.entries(bySub).length
    ? Object.entries(bySub).map(([k, h]) => `
        <div class="card-mini">
          <div style="display:flex;justify-content:space-between;"><strong>${k}</strong><span>${h.toFixed(1)}h</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((h / maxH) * 100)}%"></div></div>
        </div>
      `).join("")
    : `<div class="item-box">لا توجد بيانات مذاكرة بعد.</div>`;

  document.getElementById("studyList").innerHTML = state.study.length
    ? state.study.map((s) => `<div class="item-box"><div><strong>${s.subject}</strong> — <span>${s.topic || "بدون وصف"}</span></div><strong>${s.hours}h</strong></div>`).join("")
    : `<div class="item-box">السجل فارغ.</div>`;

  // المشاريع
  document.getElementById("projectsList").innerHTML = state.projects.length
    ? state.projects.map((p) => `
        <div class="card-mini">
          <div style="display:flex;justify-content:space-between;"><strong>${p.name}</strong><span class="pill">${p.status}</span></div>
          <small style="color:#a6b9dc;">${p.stack}</small>
          ${p.url ? `<a href="${p.url}" target="_blank" rel="noopener">${p.url}</a>` : ""}
        </div>
      `).join("")
    : `<div class="item-box">لا توجد مشاريع محفوظة.</div>`;

  // الجيمينج
  const outMap = { win: "فوز ✅", draw: "تعادل ➖", loss: "خسارة ❌" };
  document.getElementById("matchesList").innerHTML = state.matches.length
    ? state.matches.map((m) => `<div class="item-box"><div><strong>${m.game}</strong> — ${m.details}</div><strong>${outMap[m.outcome] || m.outcome}</strong></div>`).join("")
    : `<div class="item-box">لا توجد مباريات.</div>`;

  // الأمان
  document.getElementById("secList").innerHTML = state.security.length
    ? state.security.map((s) => `<div class="item-box"><span>${s.title}</span><span class="pill">${s.level}</span></div>`).join("")
    : `<div class="item-box">لا توجد سجلات أمان.</div>`;

  // اليوميات
  document.getElementById("journalList").innerHTML = state.journal.length
    ? state.journal.map((j) => `<div class="card-mini"><strong>${j.title}</strong><p style="font-size:0.85rem;color:#cbd5e1;">${j.body || ""}</p></div>`).join("")
    : `<div class="item-box">لا توجد ملاحظات.</div>`;

  // الخلاصة
  const feed = [
    ...state.study.slice(0, 2).map((s) => `📚 مذاكرة: ${s.subject} (${s.hours}h)`),
    ...state.projects.slice(0, 2).map((p) => `💻 مشروع: ${p.name} (${p.status})`),
    ...state.matches.slice(0, 2).map((m) => `🎮 ${m.game}: ${m.details}`),
    ...state.security.slice(0, 2).map((s) => `🛡️ أمان: ${s.title}`)
  ];
  document.getElementById("activityFeed").innerHTML = feed.length
    ? feed.map((f) => `<div class="item-box">${f}</div>`).join("")
    : `<div class="item-box">ابدأ بإضافة بيانات في أي قسم.</div>`;
}

paintTimer();
renderAll();
