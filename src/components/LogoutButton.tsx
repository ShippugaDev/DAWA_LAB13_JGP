"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
    return (
        <button
            onClick={() => signOut({ callbackUrl: "/signin" })}
            className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-300 hover:border-red-400/40 hover:bg-red-500/20"
        >
            Salir del juego
        </button>
    );
}