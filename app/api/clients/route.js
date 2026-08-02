import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const clients = await prisma.client.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { invoices: true } } },
  });
  return NextResponse.json(clients);
}

export async function POST(req) {
  const body = await req.json();
  if (!body.name) {
    return NextResponse.json({ error: "اسم الزبون إلزامي" }, { status: 400 });
  }
  const client = await prisma.client.create({
    data: {
      name: body.name,
      nif: body.nif || null,
      rc: body.rc || null,
      address: body.address || null,
      regime: body.regime === "IFU" ? "IFU" : "REEL",
    },
  });
  return NextResponse.json(client, { status: 201 });
}
