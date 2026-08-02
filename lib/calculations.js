// كل الحسابات الضريبية مركزة هنا — نقطة واحدة للتعديل عند تغيّر القانون

export function invoiceHT(invoice) {
  return invoice.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
}

export function invoiceTotals(invoice) {
  const ht = invoiceHT(invoice);
  const tva = ht * (invoice.tvaRate || 0);
  const tap = invoice.applyTap ? ht * ((invoice.tapRate || 0) / 100) : 0;
  const ttc = ht + tva;
  return { ht, tva, tap, ttc };
}

// تجميع فواتير فترة معينة (شهر أو سنة) لحساب صافي TVA وTAP المستحقين
export function summarizeInvoices(invoices) {
  return invoices.reduce(
    (acc, inv) => {
      const t = invoiceTotals(inv);
      acc.ht += t.ht;
      acc.tva += t.tva;
      acc.tap += t.tap;
      acc.ttc += t.ttc;
      acc.count += 1;
      return acc;
    },
    { ht: 0, tva: 0, tap: 0, ttc: 0, count: 0 }
  );
}

// تقدير الضريبة الجزافية الوحيدة (IFU) على أساس رقم الأعمال السنوي
export function estimateIFU(annualHT, ifuRate) {
  return annualHT * (ifuRate / 100);
}

export function formatDA(n) {
  if (isNaN(n) || n === undefined || n === null) n = 0;
  return n.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " دج";
}

export function monthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key) {
  const [y, m] = key.split("-");
  const names = [
    "جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان",
    "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
  ];
  return `${names[Number(m) - 1]} ${y}`;
}
