import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateScore } from "@/lib/score";

export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Avval tizimga kiring." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user || !user.email) {
    return NextResponse.json({ error: "Foydalanuvchi topilmadi." }, { status: 404 });
  }

  const score = calculateScore({
    email: user.email,
    createdAt: user.createdAt,
  });

  const now = new Date();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      score,
      verified: true,
      verifiedAt: now,
    },
  });

  return NextResponse.json({ score });
}
