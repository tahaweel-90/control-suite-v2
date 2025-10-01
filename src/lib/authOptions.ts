import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "").toLowerCase();
const HASH =
  process.env.ADMIN_PASSWORD_HASH ??
  (process.env.ADMIN_PASSWORD ? bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10) : "");

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: { email: {}, password: {} },
      async authorize(creds) {
        const email = String(creds?.email || "").trim().toLowerCase();
        const password = String(creds?.password || "");
        let okEmail = false, okPass = false;

        if (ADMIN_EMAIL) okEmail = email === ADMIN_EMAIL;
        if (HASH) okPass = await bcrypt.compare(password, HASH);

        if (process.env.DEBUG_AUTH === "1") {
          console.log("[AUTH DEBUG]", {
            envEmail: ADMIN_EMAIL || "(empty)",
            inputEmail: email || "(empty)",
            emailMatch: okEmail,
            pwSource: process.env.ADMIN_PASSWORD_HASH ? "HASH" : process.env.ADMIN_PASSWORD ? "PLAIN->HASH" : "NONE",
            pwMatch: okPass,
            authUrl: process.env.AUTH_URL || process.env.NEXTAUTH_URL || "(empty)",
          });
        }

        return okEmail && okPass ? { id: "admin", name: "Administrator", email: ADMIN_EMAIL } : null;
      },
    }),
  ],
};
