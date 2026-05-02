import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toPublicPayload } from "@/lib/public-user";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      score: true,
      verifiedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const payload = toPublicPayload({
    id: user.id,
    name: user.name,
    score: user.score,
    verifiedAt: user.verifiedAt,
  });

  if (!payload) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(payload);
}
