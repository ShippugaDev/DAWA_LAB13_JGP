import NextAuth, { type NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

import { supabaseAdmin } from "@/lib/supabaseAdmin";

const MAX_FAILED_ATTEMPTS = 3;
const LOCK_TIME_MINUTES = 5;

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        }),
        GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        }),

        CredentialsProvider({
            name: "Credenciales",

            credentials: {
                email: {
                    label: "Correo electrónico",
                    type: "email",
                },
                password: {
                    label: "Contraseña",
                    type: "password",
                },
            },

            async authorize(credentials) {
                const email = String(credentials?.email ?? "")
                    .trim()
                    .toLowerCase();

                const password = String(credentials?.password ?? "");

                if (!email || !password) {
                    throw new Error("Debes ingresar correo y contraseña.");
                }

                const { data: user, error } = await supabaseAdmin
                    .from("users")
                    .select(
                        "id, name, email, password_hash, failed_attempts, locked_until"
                    )
                    .eq("email", email)
                    .maybeSingle();

                if (error) {
                    console.error("Error consultando usuario:", error);
                    throw new Error("No se pudo validar el usuario.");
                }

                if (!user) {
                    throw new Error("Correo o contraseña incorrectos.");
                }

                const now = new Date();

                if (user.locked_until) {
                    const lockedUntil = new Date(user.locked_until);

                    if (lockedUntil > now) {
                        throw new Error(
                            `Cuenta bloqueada temporalmente. Intenta nuevamente después de las ${lockedUntil.toLocaleTimeString(
                                "es-PE",
                                {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                }
                            )}.`
                        );
                    }

                    await supabaseAdmin
                        .from("users")
                        .update({
                            failed_attempts: 0,
                            locked_until: null,
                            updated_at: new Date().toISOString(),
                        })
                        .eq("id", user.id);
                }

                const passwordMatches = await bcrypt.compare(
                    password,
                    user.password_hash
                );

                if (!passwordMatches) {
                    const newFailedAttempts = user.failed_attempts + 1;

                    if (newFailedAttempts >= MAX_FAILED_ATTEMPTS) {
                        const lockedUntil = new Date(
                            Date.now() + LOCK_TIME_MINUTES * 60 * 1000
                        );

                        await supabaseAdmin
                            .from("users")
                            .update({
                                failed_attempts: 0,
                                locked_until: lockedUntil.toISOString(),
                                updated_at: new Date().toISOString(),
                            })
                            .eq("id", user.id);

                        throw new Error(
                            `Cuenta bloqueada durante ${LOCK_TIME_MINUTES} minutos por varios intentos fallidos.`
                        );
                    }

                    await supabaseAdmin
                        .from("users")
                        .update({
                            failed_attempts: newFailedAttempts,
                            updated_at: new Date().toISOString(),
                        })
                        .eq("id", user.id);

                    const remainingAttempts =
                        MAX_FAILED_ATTEMPTS - newFailedAttempts;

                    throw new Error(
                        `Correo o contraseña incorrectos. Te quedan ${remainingAttempts} intento(s).`
                    );
                }

                await supabaseAdmin
                    .from("users")
                    .update({
                        failed_attempts: 0,
                        locked_until: null,
                        updated_at: new Date().toISOString(),
                    })
                    .eq("id", user.id);

                return {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    image: null,
                };
            },
        }),
    ],

    pages: {
        signIn: "/signin",
    },

    session: {
        strategy: "jwt",
    },

    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id;
            }

            return token;
        },

        async session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = String(token.id);
            }

            return session;
        },
    },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };