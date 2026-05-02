import type { NextAuthOptions } from "next-auth";
import type { User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";

const DEMO_EMAIL = "demo@proofpass.local";

/** JWT uchun majburiy; lokal demo .env siz ishlashi uchun faqat development da fallback. */
function resolveAuthSecret(): string | undefined {
  const env = process.env.NEXTAUTH_SECRET?.trim();
  if (env) return env;
  if (process.env.NODE_ENV !== "production") {
    return "proofpass-local-dev-only-secret-min-32chars!!";
  }
  return undefined;
}

export const authOptions: NextAuthOptions = {
  secret: resolveAuthSecret(),
  providers: [
    CredentialsProvider({
      id: "demo",
      name: "Namoyish",
      credentials: {},
      async authorize() {
        let user = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
        if (!user) {
          user = await prisma.user.create({
            data: {
              email: DEMO_EMAIL,
              name: "Namoyish — mehmon",
              emailVerified: new Date(),
            },
          });
        }
        const u: User = {
          id: user.id,
          email: user.email ?? DEMO_EMAIL,
          name: user.name ?? "Namoyish — mehmon",
          image: user.image,
        };
        return u;
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: {
    signIn: "/",
    error: "/auth/error",
  },
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = (user as { id: string }).id;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
};
