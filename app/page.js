"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { formatDA, invoiceTotals, monthKey, monthLabel } from "@/lib/calculations";

export default function DashboardPage() {
  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/clients").then((r) => r.json()),
      fetch("/api/invoices").then((r) => r.json()),
    ]).then(([c, i]) => {
      setClients(Array.isArray(c) ? c : []);
      setInvoices(Array.isArray(i) ? i : []);
      setLoading(false);
    });
  }, []);

  const thisMonth = monthKey(new Date());
  const monthInvoices = invoices.filter((inv) => monthKey(inv.date) === thisMonth);
  const monthTotals = monthInvoices.reduce(
    (acc, inv) => {
      const t = invoiceTotals(inv);
      acc.ht += t.ht;
      acc.tva += t.tva;
      acc.tap += t.tap;
      return acc;
    },
    { ht: 0, tva: 0, tap: 0 }
  );

  return (
    <div className="max-w-5xl mx-auto px-8 py-10">
      <h1 className="font-serif text-2xl mb-1">لوحة التحكم</h1>
      <p className="text-sm text-slate mb-8">نظرة عامة على شهر {monthLabel(thisMonth)}</p>

      <div className="grid grid-cols-3 gap-4 mb-10">
        <StatCard label="رقم الأعمال (HT)" value={formatDA(monthTotals.ht)} />
        <StatCard label="TVA المستحقة هذا الشهر" value={formatDA(monthTotals.tva)} accent />
        <StatCard label="عدد الفواتير" value={monthInvoices.length} />
      </div>

      <div className="flex items-center justify-between mb-3">
        <h2 className="font-serif text-lg">الزبائن</h2>
        <Link href="/clients" className="text-sm text-brass hover:text-ink">
          إدارة الزبائن ←
        </Link>
      </div>

      {loading ? (
        <p className="text-sm text-slate">جارٍ التحميل...</p>
      ) : clients.length === 0 ? (
        <div className="bg-white border border-ink/10 rounded-lg p-8 text-center">
          <p className="text-sm text-slate mb-3">لا يوجد زبائن بعد.</p>
          <Link href="/clients" className="text-sm text-brass hover:underline">
            أضف أول زبون
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-ink/10 rounded-lg divide-y divide-ink/8">
          {clients.map((c) => (
            <Link
              key={c.id}
              href={`/clients/${c.id}`}
              className="flex items-center justify-between px-5 py-3 hover:bg-ink/3 transition-colors"
            >
              <div>
                <p className="text-sm font-medium">{c.name}</p>
                <p className="text-xs text-slate">
                  {c.regime === "IFU" ? "الضريبة الجزافية الوحيدة" : "النظام الحقيقي"} · {c._count?.invoices ?? 0} فاتورة
                </p>
              </div>
              <span className="text-xs text-slate">{c.nif || "بدون NIF"}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="bg-white border border-ink/10 rounded-lg p-5">
      <p className="text-xs text-slate mb-1">{label}</p>
      <p className={`text-xl font-semibold ledger-num ${accent ? "text-brass" : ""}`}>{value}</p>
    </div>
  );
}
