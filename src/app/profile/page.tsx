import Image from "next/image";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function ProfilePage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/signin");
    }

    return (
        <main className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-gray-100 px-6">
            <section className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow-lg">
                <h1 className="mb-6 text-3xl font-bold text-gray-900">
                    Mi perfil
                </h1>

                {session.user?.image && (
                    <Image
                        src={session.user.image}
                        alt="Foto del usuario"
                        width={120}
                        height={120}
                        className="mx-auto mb-5 rounded-full"
                    />
                )}

                <div className="space-y-3 text-left">
                    <div>
                        <span className="font-semibold text-gray-800">Nombre:</span>
                        <p className="text-gray-600">
                            {session.user?.name ?? "No disponible"}
                        </p>
                    </div>

                    <div>
                        <span className="font-semibold text-gray-800">Correo:</span>
                        <p className="break-words text-gray-600">
                            {session.user?.email ?? "No disponible"}
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}