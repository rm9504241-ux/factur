import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "نظام الفوترة | محاسبة جزائرية",
  description: "نظام أتمتة الفواتير للمحاسبين والزبائن، متوافق مع القانون الجزائري",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="bg-paper text-ink min-h-screen">
        <div className="flex min-h-screen">
          <aside className="no-print w-60 shrink-0 border-l border-ink/10 bg-white flex flex-col">
            <div className="p-5 border-b border-ink/10">
              <p className="font-serif text-lg">نظام الفوترة</p>
              <p className="text-xs text-slate">محاسبة جزائرية</p>
            </div>
            <nav className="flex-1 p-3 space-y-1 text-sm">
              <NavLink href="/">لوحة التحكم</NavLink>
              <NavLink href="/clients">الزبائن</NavLink>
              <NavLink href="/invoices/new">فاتورة جديدة</NavLink>
              <NavLink href="/settings">إعدادات الضرائب</NavLink>
            </nav>
            <div className="p-4 text-[11px] text-slate border-t border-ink/10">
              المرحلة 2 — قاعدة بيانات + حسابات شهرية
            </div>
          </aside>
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}

function NavLink({ href, children }) {
  return (
    <Link
      href={href}
      className="block px-3 py-2 rounded-md hover:bg-ink/5 transition-colors"
    >
      {children}
    </Link>
  );
}
