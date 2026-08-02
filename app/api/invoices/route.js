import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const clientId = searchParams.get("clientId");
  const invoices = await prisma.invoice.findMany({
    where: clientId ? { clientId } : undefined,
    include: { items: true, client: true },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(invoices);
}

export async function POST(req) {
  const body = await req.json();
  if (!body.clientId || !body.items || body.items.length === 0) {
    return NextResponse.json({ error: "الزبون وبنود الفاتورة إلزاميون" }, { status: 400 });
  }

  const invoice = await prisma.invoice.create({
    data: {
      number: body.number || `F-${Date.now()}`,
      date: body.date ? new Date(body.date) : new Date(),
      clientId: body.clientId,
      tvaRate: Number(body.tvaRate ?? 0.19),
      applyTap: !!body.applyTap,
      tapRate: Number(body.tapRate ?? 2),
      sellerName: body.seller?.name || null,
      sellerNif: body.seller?.nif || null,
      sellerRc: body.seller?.rc || null,
      sellerArt: body.seller?.art || null,
      sellerAddr: body.seller?.address || null,
      items: {
        create: body.items.map((it) => ({
          desc: it.desc || "",
          qty: Number(it.qty) || 0,
          price: Number(it.price) || 0,
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json(invoice, { status: 201 });
}
