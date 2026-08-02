"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const emptyForm = { name: "", nif: "", rc: "", address: "", regime: "REEL" };

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = () => fetch("/api/clients").then((r) => r.json()).then((d) => setClients(Array.isArray(d) ? d : []));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    await fetch("/api/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm(emptyForm);
    setSaving(false);
    load();
  };

  const remove = async (id) => {
    if (!confirm("حذف هذا الزبون وكل فواتيره؟")) return;
    await fetch(`/api/clients/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="font-serif text-2xl mb-6">الزبائن</h1>

      <form onSubmit={submit} className="bg-white border border-ink/10 rounded-lg p-5 mb-8">
        <p className="text-xs text-brass uppercase tracking-wider mb-3">إضافة زبون جديد</p>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <input
            className="border border-ink/15 rounded-md px-3 py-2 text-sm"
            placeholder="الاسم التجاري *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
          <input
            className="border border-ink/15 rounded-md px-3 py-2 text-sm"
            placeholder="العنوان"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <input
            className="border border-ink/15 rounded-md px-3 py-2 text-sm ledger-num"
            placeholder="NIF"
            value={form.nif}
            onChange={(e) => setForm({ ...form, nif: e.target.value })}
          />
          <input
            className="border border-ink/15 rounded-md px-3 py-2 text-sm ledger-num"
            placeholder="RC"
            value={form.rc}
            onChange={(e) => setForm({ ...form, rc: e.target.value })}
          />
        </div>
        <div className="flex items-center justify-between">
          <select
            className="border border-ink/15 rounded-md px-3 py-2 text-sm"
            value={form.regime}
            onChange={(e) => setForm({ ...form, regime: e.target.value })}
          >
            <option value="REEL">النظام الحقيقي</option>
            <option value="IFU">الضريبة الجزافية الوحيدة (IFU)</option>
          </select>
          <button
            disabled={saving}
            className="bg-ink text-paper px-4 py-2 rounded-md text-sm hover:bg-ink/90 disabled:opacity-50"
          >
            {saving ? "جارٍ الحفظ..." : "حفظ الزبون"}
          </button>
        </div>
      </form>

      <div className="bg-white border border-ink/10 rounded-lg divide-y divide-ink/8">
        {clients.length === 0 && <p className="text-sm text-slate p-5">لا يوجد زبائن بعد.</p>}
        {clients.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-5 py-3">
            <Link href={`/clients/${c.id}`} className="flex-1">
              <p className="text-sm font-medium">{c.name}</p>
              <p className="text-xs text-slate">
                {c.regime === "IFU" ? "IFU" : "النظام الحقيقي"} · NIF: {c.nif || "—"} · RC: {c.rc || "—"}
              </p>
            </Link>
            <button onClick={() => remove(c.id)} className="text-xs text-slate hover:text-red-600">
              حذف
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
