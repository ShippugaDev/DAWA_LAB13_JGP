"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { FaGithub, FaGoogle } from "react-icons/fa";

export default function LoginPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
    const [loadingGitHub, setLoadingGitHub] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loadingCredentials, setLoadingCredentials] = useState(false);
    const [loadingGoogle, setLoadingGoogle] = useState(false);

    const handleCredentialsSignIn = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setMessage("");
        setLoadingCredentials(true);

        try {
            const result = await signIn("credentials", {
                email,
                password,
                redirect: false,
                callbackUrl,
            });

            if (result?.error) {
                setMessage(result.error);
                return;
            }

            router.push(result?.url ?? callbackUrl);
            router.refresh();
        } catch (error) {
            console.error(error);
            setMessage("Ocurrió un error al iniciar sesión.");
        } finally {
            setLoadingCredentials(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setLoadingGoogle(true);

        await signIn("google", {
            callbackUrl,
        });
    };
    const handleGitHubSignIn = async () => {
        setLoadingGitHub(true);

        await signIn("github", {
            callbackUrl,
        });
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-10">
            <section className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
                <h1 className="mb-2 text-center text-3xl font-bold text-gray-900">
                    Iniciar sesión
                </h1>

                <p className="mb-6 text-center text-gray-600">
                    Accede con tu correo o con tu cuenta de Google.
                </p>

                <form
                    onSubmit={handleCredentialsSignIn}
                    className="space-y-4"
                >
                    <div>
                        <label
                            htmlFor="email"
                            className="mb-1 block font-medium text-gray-800"
                        >
                            Correo electrónico
                        </label>

                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="correo@ejemplo.com"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="mb-1 block font-medium text-gray-800"
                        >
                            Contraseña
                        </label>

                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Ingresa tu contraseña"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                            required
                        />
                    </div>

                    {message && (
                        <p className="rounded-lg bg-red-100 px-4 py-3 text-sm text-red-700">
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loadingCredentials}
                        className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                        {loadingCredentials
                            ? "Ingresando..."
                            : "Iniciar sesión"}
                    </button>
                </form>

                <div className="my-6 flex items-center gap-3">
                    <div className="h-px flex-1 bg-gray-300" />
                    <span className="text-sm text-gray-500">o</span>
                    <div className="h-px flex-1 bg-gray-300" />
                </div>

                <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={loadingGoogle}
                    className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-900 transition hover:bg-gray-100 disabled:cursor-not-allowed"
                >
                    <FaGoogle className="text-xl" />

                    {loadingGoogle
                        ? "Redirigiendo..."
                        : "Continuar con Google"}
                </button>
                <button
                    type="button"
                    onClick={handleGitHubSignIn}
                    disabled={loadingGitHub}
                    className="mt-3 flex w-full items-center justify-center gap-3 rounded-lg bg-gray-900 px-4 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                >
                    <FaGithub className="text-xl" />

                    {loadingGitHub
                        ? "Redirigiendo..."
                        : "Continuar con GitHub"}
                </button>
                <p className="mt-6 text-center text-gray-600">
                    ¿No tienes una cuenta?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-black underline"
                    >
                        Regístrate
                    </Link>
                </p>
            </section>
        </main>
    );
}