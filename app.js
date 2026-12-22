"use strict";
const $ = (id) => document.getElementById(id);
const form = $("form");
const KEY = "local-business-automation-leads";

function readForm() {
  const data = Object.fromEntries(new FormData(form).entries());
  for (const key of ["hasWebsite", "hasMenu", "hasBooking", "hasPhotos"]) data[key] = Boolean(data[key]);
  return data;
}
function fillForm(business) {
  for (const [key, value] of Object.entries(business)) {
    const field = form.elements[key];
    if (!field) continue;
    if (field.type === "checkbox") field.checked = Boolean(value);
    else field.value = value == null ? "" : value;
  }
  render();
}
function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type: type || "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function loadLeads() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
}
function saveLeads(leads) { localStorage.setItem(KEY, JSON.stringify(leads)); }

function renderLeads() {
  const leads = loadLeads();
  $("leads").innerHTML = leads.length ? "" : "<li>No saved leads yet.</li>";
  leads.forEach((lead, index) => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${lead.name || "Unnamed"} · ${LocalBoost.audit(lead).score}/100`;
    const load = document.createElement("button");
    load.type = "button"; load.textContent = "Load";
    load.onclick = () => fillForm(lead);
    const del = document.createElement("button");
    del.type = "button"; del.textContent = "Delete";
    del.onclick = () => { const next = loadLeads(); next.splice(index, 1); saveLeads(next); renderLeads(); };
    const group = document.createElement("span");
    group.append(load, " ", del);
    li.append(label, group);
    $("leads").append(li);
  });
}

function render() {
  const business = readForm();
  const report = LocalBoost.audit(business);
  $("score").textContent = report.score;
  $("grade").textContent = report.grade;
  $("barFill").style.width = report.score + "%";
  $("auditList").innerHTML = report.items
    .map((i) => `<li class="${i.ok ? "ok" : "miss"}">${i.ok ? "✅" : "⚠️"} ${i.label} (${i.weight} pts)</li>`)
    .join("");
  $("preview").srcdoc = LocalBoost.generateWebsite(business);
  const email = LocalBoost.generateEmail(business, $("emailLang").value);
  $("emailSubject").textContent = "Subject: " + email.subject;
  $("emailBody").textContent = email.body;
}

LocalBoost.SAMPLES.forEach((sample) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Sample: " + sample.name;
  button.onclick = () => fillForm(sample);
  $("samples").append(button);
});

form.addEventListener("input", render);
$("emailLang").addEventListener("change", render);
$("save").onclick = () => {
  const business = readForm();
  if (!business.name.trim()) return alert("Give the business a name first.");
  const leads = loadLeads().filter((l) => l.name !== business.name);
  leads.push(business); saveLeads(leads); renderLeads();
};
$("exportJson").onclick = () => download("leads.json", JSON.stringify(loadLeads(), null, 2), "application/json");
$("importJson").onchange = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!Array.isArray(parsed)) throw new Error("not an array");
    saveLeads(parsed); renderLeads(); alert(`Imported ${parsed.length} leads.`);
  } catch { alert("That file is not a valid leads JSON export."); }
};
$("downloadSite").onclick = () => {
  const business = readForm();
  download(LocalBoost.slugify(business.name) + "-website.html", LocalBoost.generateWebsite(business), "text/html;charset=utf-8");
};
$("openSite").onclick = () => {
  const url = URL.createObjectURL(new Blob([LocalBoost.generateWebsite(readForm())], { type: "text/html" }));
  window.open(url, "_blank");
};
$("copyEmail").onclick = async () => {
  const email = LocalBoost.generateEmail(readForm(), $("emailLang").value);
  await navigator.clipboard.writeText("Subject: " + email.subject + "\n\n" + email.body);
  $("copyEmail").textContent = "✅ Copied";
  setTimeout(() => { $("copyEmail").textContent = "📋 Copy email"; }, 1600);
};
$("downloadEmail").onclick = () => {
  const business = readForm();
  const email = LocalBoost.generateEmail(business, $("emailLang").value);
  download(LocalBoost.slugify(business.name) + "-email.txt", "Subject: " + email.subject + "\n\n" + email.body);
};

fillForm(LocalBoost.SAMPLES[0]);
renderLeads();
