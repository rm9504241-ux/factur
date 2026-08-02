"use client";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then(setSettings);
  }, []);

  const save = async () => {
    setSaving(true);
    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  if (!settings) return <div className="max-w-2xl mx-auto px-8 py-10 text-sm text-slate">جارٍ التحميل...</div>;

  return (
    <div className="max-w-2xl mx-auto px-8 py-10">
      <h1 className="font-serif text-2xl mb-2">إعدادات الضرائب</h1>
      <p className="text-sm text-slate mb-8">
        هذه النسب تُطبَّق تلقائيًا على كل فاتورة جديدة. عدّلها هنا عند صدور قانون مالية جديد، دون الحاجة لتعديل الكود.
      </p>

      <div className="bg-white border border-ink/10 rounded-lg p-6 space-y-5">
        <Field
          label="نسبة TVA الافتراضية (%)"
          value={settings.tvaDefault * 100}
          onChange={(v) => setSettings({ ...settings, tvaDefault: v / 100 })}
        />
        <Field
          label="نسبة TAP — الرسم على النشاط المهني (%)"
          value={settings.tapRate}
          onChange={(v) => setSettings({ ...settings, tapRate: v })}
        />
        <Field
          label="نسبة IFU — الضريبة الجزافية الوحيدة (%)"
          value={settings.ifuRate}
          onChange={(v) => setSettings({ ...settings, ifuRate: v })}
        />
        <button
          onClick={save}
          disabled={saving}
          className="bg-ink text-paper px-4 py-2 rounded-md text-sm disabled:opacity-50"
        >
          {saving ? "جارٍ الحفظ..." : saved ? "تم الحفظ ✓" : "حفظ الإعدادات"}
        </button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-xs text-slate mb-1">{label}</label>
      <input
        type="number"
        step="0.1"
        className="border border-ink/15 rounded-md px-3 py-2 text-sm w-40 ledger-num"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
