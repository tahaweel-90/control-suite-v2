import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "").toLowerCase();
const HASH =
  process.env.ADMIN_PASSWORD_HASH ??
  (process.env.ADMIN_PASSWORD ? bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10) : "");

const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        const email = String(creds?.email || "").trim().toLowerCase();
        const password = String(creds?.password || "");
        if (!email || !password || !ADMIN_EMAIL || !HASH) return null;
        const okEmail = email === ADMIN_EMAIL;
        const okPass = await bcrypt.compare(password, HASH);
        return okEmail && okPass ? { id: "admin", name: "Administrator", email: ADMIN_EMAIL } : null;
      },
    }),
  ],
});

export const { GET, POST } = handlers; // ← نُصدِّر نقاط الاندماج للراوتر
export { auth, signIn, signOut };
