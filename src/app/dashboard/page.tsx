import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/signin");
    }

    return (
        <main className="flex min-h-[calc(100vh-72px)] items-center justify-center bg-gray-100 px-6">
            <section className="w-full max-w-2xl rounded-xl bg-white p-8 text-center shadow-lg">
                <h1 className="mb-4 text-3xl font-bold text-gray-900">
                    Dashboard
                </h1>

                <p className="text-lg text-gray-600">
                    Bienvenido, {session.user?.name ?? "usuario"}
                </p>

                <p className="mt-2 text-gray-500">
                    {session.user?.email}
                </p>
            </section>
        </main>
    );
}