"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  formatDA,
  invoiceTotals,
  summarizeInvoices,
  monthKey,
  monthLabel,
  estimateIFU,
} from "@/lib/calculations";

export default function ClientDetailPage({ params }) {
  const { id } = params;
  const [client, setClient] = useState(null);
  const [settings, setSettings] = useState(null);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetch(`/api/clients/${id}`).then((r) => r.json()).then(setClient);
    fetch("/api/settings").then((r) => r.json()).then(setSettings);
  }, [id]);

  if (!client) return <div className="max-w-5xl mx-auto px-8 py-10 text-sm text-slate">جارٍ التحميل...</div>;
  if (client.error) return <div className="max-w-5xl mx-auto px-8 py-10 text-sm text-red-600">{client.error}</div>;

  const invoices = client.invoices || [];
  const yearInvoices = invoices.filter((inv) => new Date(inv.date).getFullYear() === year);
  const annual = summarizeInvoices(yearInvoices);

  // تجميع حسب الشهر
  const byMonth = {};
  yearInvoices.forEach((inv) => {
    const k = monthKey(inv.date);
    if (!byMonth[k]) byMonth[k] = [];
    byMonth[k].push(inv);
  });
  const months = Object.keys(byMonth).sort().reverse();

  const years = Array.from(new Set(invoices.map((inv) => new Date(inv.date).getFullYear()))).sort((a, b) => b - a);
  if (years.length === 0) years.push(new Date().getFullYear());

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <Link href="/clients" className="text-xs text-slate hover:text-ink">← الزبائن</Link>
      <div className="flex items-center justify-between mt-2 mb-6">
        <div>
          <h1 className="font-serif text-2xl">{client.name}</h1>
          <p className="text-sm text-slate">
            {client.regime === "IFU" ? "الضريبة الجزافية الوحيدة" : "النظام الحقيقي"} · NIF: {client.nif || "—"} · RC: {client.rc || "—"}
          </p>
        </div>
        <Link
          href={`/invoices/new?clientId=${client.id}`}
          className="bg-ink text-paper px-4 py-2 rounded-md text-sm hover:bg-ink/90"
        >
          + فاتورة جديدة
        </Link>
      </div>

      {/* Annual summary */}
      <div className="bg-white border border-ink/10 rounded-lg p-5 mb-8">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs text-brass uppercase tracking-wider">الملخص السنوي</p>
          <select
            className="border border-ink/15 rounded-md px-2 py-1 text-sm"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-4 gap-4 mb-4">
          <MiniStat label="رقم الأعمال (HT)" value={formatDA(annual.ht)} />
          <MiniStat label="إجمالي TVA" value={formatDA(annual.tva)} />
          <MiniStat label="إجمالي TAP" value={formatDA(annual.tap)} />
          <MiniStat label="عدد الفواتير" value={annual.count} />
        </div>
        {client.regime === "IFU" && settings && (
          <div className="border-t border-ink/8 pt-3 text-sm">
            <span className="text-slate">تقدير الضريبة الجزافية الوحيدة (IFU بنسبة {settings.ifuRate}%): </span>
            <span className="font-medium ledger-num">{formatDA(estimateIFU(annual.ht, settings.ifuRate))}</span>
          </div>
        )}
      </div>

      {/* Monthly breakdown */}
      <p className="text-xs text-brass uppercase tracking-wider mb-3">التصريحات الشهرية</p>
      <div className="space-y-3 mb-8">
        {months.length === 0 && (
          <div className="bg-white border border-ink/10 rounded-lg p-6 text-center text-sm text-slate">
            لا توجد فواتير لسنة {year}
          </div>
        )}
        {months.map((k) => {
          const s = summarizeInvoices(byMonth[k]);
          return (
            <div key={k} className="bg-white border border-ink/10 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium">{monthLabel(k)}</p>
                <p className="text-xs text-slate">{s.count} فاتورة</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <span>HT: <span className="ledger-num">{formatDA(s.ht)}</span></span>
                <span>TVA مستحقة: <span className="ledger-num text-brass">{formatDA(s.tva)}</span></span>
                <span>TAP: <span className="ledger-num">{formatDA(s.tap)}</span></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Invoice list */}
      <p className="text-xs text-brass uppercase tracking-wider mb-3">كل الفواتير</p>
      <div className="bg-white border border-ink/10 rounded-lg divide-y divide-ink/8">
        {invoices.length === 0 && <p className="text-sm text-slate p-5">لا توجد فواتير بعد.</p>}
        {invoices.map((inv) => {
          const t = invoiceTotals(inv);
          return (
            <div key={inv.id} className="flex items-center justify-between px-5 py-3">
              <div>
                <p className="text-sm font-medium ledger-num">{inv.number}</p>
                <p className="text-xs text-slate">{new Date(inv.date).toLocaleDateString("fr-FR")}</p>
              </div>
              <p className="text-sm ledger-num">{formatDA(t.ttc)}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div>
      <p className="text-[11px] text-slate mb-0.5">{label}</p>
      <p className="text-sm font-semibold ledger-num">{value}</p>
    </div>
  );
}
