import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req, { params }) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: params.id },
    include: { items: true, client: true },
  });
  if (!invoice) return NextResponse.json({ error: "الفاتورة غير موجودة" }, { status: 404 });
  return NextResponse.json(invoice);
}

export async function DELETE(req, { params }) {
  await prisma.invoice.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
