"use client";

import { useState } from "react";

const LABELS = {
  en: {
    badge: "Malta Local Councils • Pilot AI Service Portal",
    title: "Submit a Citizen Request",
    subtitle: "Report an issue or log a counter/phone request across participating Local Councils.",
    council: "Local Council",
    channel: "Intake Channel",
    channels: {
      web: "Citizen Web Form (Public)",
      walkin: "Walk-in Counter Log (Staff)",
      phone: "Telephone Call Log (Staff)",
    },
    name: "Resident Full Name",
    namePlaceholder: "e.g. Maria Borg",
    contact: "Email or Mobile Number",
    contactPlaceholder: "e.g. +356 7900 1234",
    message: "Request / Issue Description",
    messagePlaceholder: "Describe the issue, street name, and locality...",
    submit: "Submit & Run AI Triage",
    submitting: "Analyzing with AI...",
    resultTitle: "Request Logged",
  },
  mt: {
    badge: "Kunsilli Lokali ta' Malta • Portal Pilota bl-AI",
    title: "Ibgħat Talba taċ-Ċittadin",
    subtitle: "Irrapporta problema jew niżżel talba mill-uffiċċju jew bit-telefon.",
    council: "Kunsill Lokali",
    channel: "Kanal ta' Dħul",
    channels: {
      web: "Formola Web taċ-Ċittadin",
      walkin: "Reġistrazzjoni fl-Uffiċċju (Staff)",
      phone: "Reġistrazzjoni ta' Telefonata (Staff)",
    },
    name: "Isem u Kunjom tar-Resident",
    namePlaceholder: "eż. Maria Borg",
    contact: "Email jew Numru tal-Mowbajl",
    contactPlaceholder: "eż. +356 7900 1234",
    message: "Deskrizzjoni tat-Talba / Problema",
    messagePlaceholder: "Iddeskrivi l-problema, l-isem tat-triq, u l-lokalità...",
    submit: "Ibgħat u Analizza bl-AI",
    submitting: "Qed janalizza bl-AI...",
    resultTitle: "Talba Reġistrata",
  },
};

export default function IntakePage() {
  const [lang, setLang] = useState("en");
  const [form, setForm] = useState({
    council: "Santa Lucija",
    channel: "web",
    citizen_name: "",
    contact: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const t = LABELS[lang];

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`/api/v1/channels/${form.channel}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error (data.error || "Failed to submit request");

	    //setResult(data.case);
	    setResult ({
		    ...data.case,
		    "ack": data.ack,
	    });

      setForm((prev) => ({ ...prev, citizen_name: "", contact: "", message: "" }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Top Bar with Bilingual Toggle */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-800 bg-blue-100 px-3 py-1 rounded-full">
            {t.badge}
          </span>
          <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 text-sm">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`px-3 py-1 rounded-md font-medium ${
                lang === "en" ? "bg-blue-800 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("mt")}
              className={`px-3 py-1 rounded-md font-medium ${
                lang === "mt" ? "bg-blue-800 text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Malti
            </button>
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 md:p-8">
          <h1 className="text-2xl font-bold text-slate-900">{t.title}</h1>
          <p className="text-sm text-slate-600 mt-1 mb-6">{t.subtitle}</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t.council}
                </label>
                <select
                  value={form.council}
                  onChange={(e) => setForm({ ...form, council: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="Santa Lucija">Santa Lucija (Lead Council)</option>
                  <option value="Dingli">Dingli</option>
                  <option value="Swieqi">Swieqi</option>
                  <option value="Fgura">Fgura</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t.channel}
                </label>
                <select
                  value={form.channel}
                  onChange={(e) => setForm({ ...form, channel: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="web">{t.channels.web}</option>
                  <option value="walkin">{t.channels.walkin}</option>
                  <option value="phone">{t.channels.phone}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t.name}
                </label>
                <input
                  type="text"
                  value={form.citizen_name}
                  onChange={(e) => setForm({ ...form, citizen_name: e.target.value })}
                  placeholder={t.namePlaceholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  {t.contact}
                </label>
                <input
                  type="text"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  placeholder={t.contactPlaceholder}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t.message}
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder={t.messagePlaceholder}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-800 hover:bg-blue-900 disabled:bg-slate-400 text-white font-medium py-2.5 px-4 text-sm transition"
            >
              {loading ? t.submitting : t.submit}
            </button>
          </form>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
              Error: {error} (Ensure Express backend is running on port 4000)
            </div>
          )}
        </div>

        {/* Live AI Triage Output Card */}
        {result && (
          <div className="mt-6 bg-white shadow-sm border border-emerald-200 rounded-xl p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div>
                <span className="text-xs font-semibold text-emerald-700 uppercase">
                  {t.resultTitle}
                </span>
                <h2 className="text-lg font-bold text-slate-900">
                  {result.id} — {result.council}
                </h2>
              </div>
              <span className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded">
                Status: {result.status}
              </span>
            </div>

            {result.ai_triage ? (
              <div className="space-y-3 text-sm">
                <div className="flex flex-wrap gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-800 font-medium">
                    Category: {result.ai_triage.category}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-amber-50 text-amber-800 font-medium">
                    Priority: {result.ai_triage.priority}
                  </span>
                  <span className="px-2.5 py-0.5 rounded bg-purple-50 text-purple-800 font-medium">
                    Language: {result.ai_triage.language}
                  </span>
                  {result.ai_triage.external_dependency && (
                    <span className="px-2.5 py-0.5 rounded bg-rose-50 text-rose-800 font-medium">
                      External Entity: {result.ai_triage.external_dependency}
                    </span>
                  )}
                </div>

                <div>
                  <span className="font-semibold text-slate-700">AI Summary: </span>
                  <span className="text-slate-600">{result.ai_triage.summary}</span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="text-xs font-semibold text-slate-500 uppercase mb-1">
                    AI Suggested Acknowledgement (Human Review Ready)
                  </div>
                  <p className="text-slate-800">{result.ai_triage.draft_reply}</p>
                </div>
              </div>
            ) : (
		<div className="rounded-lg bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
			<p>{result.ack}</p>
			<p className="text-xs text-emerald-700 mt-2">
      				Language detected: <strong>{result.language?.toUpperCase()}</strong>
			</p>
		</div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
