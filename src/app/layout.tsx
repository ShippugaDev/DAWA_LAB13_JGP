import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import Link from "next/link";
import Image from "next/image";
import { getServerSession } from "next-auth";

import LogoutButton from "@/components/LogoutButton";
import Provider from "@/components/SessionProvider";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Next Auth App",
  description: "Aplicación con autenticación usando NextAuth",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Provider>
          <nav className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 px-6 py-4 text-white backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between">
              <Link href="/" className="group flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-500 text-xl font-black shadow-lg shadow-violet-500/20 transition group-hover:scale-105">
                  AQ
                </div>

                <div>
                  <p className="text-lg font-black tracking-wide">
                    AuthQuest
                  </p>
                  <p className="text-xs text-slate-400">
                    Centro de autenticación
                  </p>
                </div>
              </Link>

              <ul className="flex items-center gap-3">
                <li>
                  <Link
                    href="/dashboard"
                    className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    Misiones
                  </Link>
                </li>

                {session?.user && (
                  <li>
                    <Link
                      href="/profile"
                      className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
                    >
                      Mi jugador
                    </Link>
                  </li>
                )}

                {session?.user && (
                  <li>
                    <LogoutButton />
                  </li>
                )}

                {session?.user?.image && (
                  <li className="ml-2">
                    <div className="rounded-full bg-gradient-to-br from-violet-500 to-blue-500 p-[2px]">
                      <Image
                        height={42}
                        width={42}
                        src={session.user.image}
                        alt="Foto de perfil"
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    </div>
                  </li>
                )}
              </ul>
            </div>
          </nav>

          <main>{children}</main>
        </Provider>
      </body>
    </html>
  );
}