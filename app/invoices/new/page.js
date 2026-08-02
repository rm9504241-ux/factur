"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { formatDA } from "@/lib/calculations";

const emptyItem = () => ({ id: crypto.randomUUID(), desc: "", qty: 1, price: 0 });

const TVA_RATES = [
  { label: "19% (تعريفة عامة)", value: 0.19 },
  { label: "9% (تعريفة مخفضة)", value: 0.09 },
  { label: "0% (معفى)", value: 0 },
];

export default function NewInvoicePage() {
  const params = useSearchParams();
  const router = useRouter();
  const preselectedClient = params.get("clientId") || "";

  const [clients, setClients] = useState([]);
  const [clientId, setClientId] = useState(preselectedClient);
  const [seller, setSeller] = useState({ name: "", nif: "", rc: "", art: "", address: "" });
  const [items, setItems] = useState([emptyItem()]);
  const [tvaRate, setTvaRate] = useState(0.19);
  const [applyTap, setApplyTap] = useState(false);
  const [tapRate, setTapRate] = useState(2);
  const [number, setNumber] = useState(`F-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/clients").then((r) => r.json()).then((d) => setClients(Array.isArray(d) ? d : []));
    fetch("/api/settings").then((r) => r.json()).then((s) => {
      if (s?.tvaDefault !== undefined) setTvaRate(s.tvaDefault);
      if (s?.tapRate !== undefined) setTapRate(s.tapRate);
    });
  }, []);

  const totals = useMemo(() => {
    const ht = items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
    const tva = ht * tvaRate;
    const tap = applyTap ? ht * (tapRate / 100) : 0;
    return { ht, tva, tap, ttc: ht + tva };
  }, [items, tvaRate, applyTap, tapRate]);

  const updateItem = (id, field, value) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  const addItem = () => setItems((prev) => [...prev, emptyItem()]);
  const removeItem = (id) => setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));

  const save = async () => {
    if (!clientId) {
      alert("اختر الزبون أولاً");
      return;
    }
    setSaving(true);
    const res = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, seller, items, tvaRate, applyTap, tapRate, number, date }),
    });
    setSaving(false);
    if (res.ok) {
      setSaved(true);
      setTimeout(() => router.push(`/clients/${clientId}`), 900);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <div className="flex items-center justify-between mb-6 no-print">
        <h1 className="font-serif text-2xl">فاتورة جديدة</h1>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="border border-ink/15 px-4 py-2 rounded-md text-sm">
            طباعة
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="bg-ink text-paper px-4 py-2 rounded-md text-sm disabled:opacity-50"
          >
            {saving ? "جارٍ الحفظ..." : saved ? "تم الحفظ ✓" : "حفظ الفاتورة"}
          </button>
        </div>
      </div>

      <div className="bg-white border border-ink/10 rounded-lg p-8">
        <div className="flex justify-between items-start border-b-2 border-ink pb-5 mb-6">
          <h2 className="font-serif text-2xl">فاتورة</h2>
          <div className="text-left text-sm" dir="ltr">
            <div className="flex gap-2 mb-1">
              <span className="text-slate text-xs">N°</span>
              <input className="border-b border-dashed border-ink/30 ledger-num" value={number} onChange={(e) => setNumber(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <span className="text-slate text-xs">التاريخ</span>
              <input type="date" className="border-b border-dashed border-ink/30 ledger-num" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-6">
          <div>
            <p className="text-xs text-brass uppercase tracking-wider mb-2">البائع</p>
            <div className="space-y-1.5 text-sm">
              <input className="w-full border-b border-ink/15 py-1 outline-none" placeholder="اسم المؤسسة" value={seller.name} onChange={(e) => setSeller({ ...seller, name: e.target.value })} />
              <input className="w-full border-b border-ink/15 py-1 outline-none text-xs" placeholder="العنوان" value={seller.address} onChange={(e) => setSeller({ ...seller, address: e.target.value })} />
              <div className="flex gap-2">
                <input className="w-1/2 border-b border-ink/15 py-1 outline-none text-xs ledger-num" placeholder="NIF" value={seller.nif} onChange={(e) => setSeller({ ...seller, nif: e.target.value })} />
                <input className="w-1/2 border-b border-ink/15 py-1 outline-none text-xs ledger-num" placeholder="RC" value={seller.rc} onChange={(e) => setSeller({ ...seller, rc: e.target.value })} />
              </div>
              <input className="w-full border-b border-ink/15 py-1 outline-none text-xs ledger-num" placeholder="رقم مادة CNAS" value={seller.art} onChange={(e) => setSeller({ ...seller, art: e.target.value })} />
            </div>
          </div>
          <div>
            <p className="text-xs text-brass uppercase tracking-wider mb-2">الزبون</p>
            <select
              className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            >
              <option value="">اختر الزبون...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {clients.length === 0 && (
              <p className="text-xs text-slate mt-2">لا يوجد زبائن — أضف واحدًا من صفحة الزبائن أولاً.</p>
            )}
          </div>
        </div>

        <table className="w-full text-sm mb-2">
          <thead>
            <tr className="border-b border-ink/20 text-slate text-xs uppercase">
              <th className="text-right py-2 font-normal">البيان</th>
              <th className="text-center py-2 font-normal w-20">الكمية</th>
              <th className="text-center py-2 font-normal w-32">السعر</th>
              <th className="text-left py-2 font-normal w-32">المجموع</th>
              <th className="no-print w-8"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.id} className="border-b border-ink/8">
                <td className="py-2">
                  <input className="w-full outline-none" placeholder="وصف السلعة أو الخدمة" value={it.desc} onChange={(e) => updateItem(it.id, "desc", e.target.value)} />
                </td>
                <td className="py-2 text-center">
                  <input type="number" className="w-16 outline-none text-center ledger-num" value={it.qty} onChange={(e) => updateItem(it.id, "qty", e.target.value)} />
                </td>
                <td className="py-2 text-center">
                  <input type="number" className="w-24 outline-none text-center ledger-num" value={it.price} onChange={(e) => updateItem(it.id, "price", e.target.value)} />
                </td>
                <td className="py-2 text-left ledger-num" dir="ltr">{formatDA((it.qty || 0) * (it.price || 0))}</td>
                <td className="no-print text-center">
                  <button onClick={() => removeItem(it.id)} className="text-slate hover:text-red-600 text-xs">حذف</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={addItem} className="no-print text-xs text-brass hover:text-ink mb-6">+ إضافة سطر</button>

        <div className="no-print flex flex-wrap gap-4 items-end mb-6 border-t border-ink/8 pt-4">
          <div>
            <label className="block text-xs text-slate mb-1">TVA</label>
            <select className="border border-ink/15 rounded-md px-3 py-1.5 text-sm" value={tvaRate} onChange={(e) => setTvaRate(Number(e.target.value))}>
              {TVA_RATES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" checked={applyTap} onChange={(e) => setApplyTap(e.target.checked)} />
            <label className="text-sm">تطبيق TAP</label>
          </div>
          {applyTap && (
            <div>
              <label className="block text-xs text-slate mb-1">نسبة TAP %</label>
              <input type="number" className="border border-ink/15 rounded-md px-3 py-1.5 text-sm w-20 ledger-num" value={tapRate} onChange={(e) => setTapRate(Number(e.target.value))} />
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <div className="w-64" dir="ltr">
            <div className="flex justify-between text-sm py-1"><span>Total HT</span><span className="ledger-num">{formatDA(totals.ht)}</span></div>
            <div className="flex justify-between text-sm py-1"><span>TVA ({(tvaRate * 100).toFixed(0)}%)</span><span className="ledger-num">{formatDA(totals.tva)}</span></div>
            {applyTap && <div className="flex justify-between text-sm py-1 text-slate"><span>TAP ({tapRate}%)</span><span className="ledger-num">{formatDA(totals.tap)}</span></div>}
            <div className="flex justify-between py-2 mt-1 border-t-2 border-ink font-semibold"><span>Total TTC</span><span className="ledger-num">{formatDA(totals.ttc)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
