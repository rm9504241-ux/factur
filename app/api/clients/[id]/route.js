import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req, { params }) {
  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: { invoices: { include: { items: true }, orderBy: { date: "desc" } } },
  });
  if (!client) return NextResponse.json({ error: "الزبون غير موجود" }, { status: 404 });
  return NextResponse.json(client);
}

export async function PUT(req, { params }) {
  const body = await req.json();
  const client = await prisma.client.update({
    where: { id: params.id },
    data: {
      name: body.name,
      nif: body.nif || null,
      rc: body.rc || null,
      address: body.address || null,
      regime: body.regime === "IFU" ? "IFU" : "REEL",
    },
  });
  return NextResponse.json(client);
}

export async function DELETE(req, { params }) {
  await prisma.client.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
