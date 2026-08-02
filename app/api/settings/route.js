import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  let settings = await prisma.taxSettings.findUnique({ where: { id: 1 } });
  if (!settings) {
    settings = await prisma.taxSettings.create({
      data: { id: 1, tvaDefault: 0.19, tapRate: 2, ifuRate: 5 },
    });
  }
  return NextResponse.json(settings);
}

export async function PUT(req) {
  const body = await req.json();
  const settings = await prisma.taxSettings.upsert({
    where: { id: 1 },
    update: {
      tvaDefault: Number(body.tvaDefault),
      tapRate: Number(body.tapRate),
      ifuRate: Number(body.ifuRate),
    },
    create: {
      id: 1,
      tvaDefault: Number(body.tvaDefault ?? 0.19),
      tapRate: Number(body.tapRate ?? 2),
      ifuRate: Number(body.ifuRate ?? 5),
    },
  });
  return NextResponse.json(settings);
}
