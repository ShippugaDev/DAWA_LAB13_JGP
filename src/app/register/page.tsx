"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [isError, setIsError] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setMessage("");
        setIsError(false);
        setLoading(true);

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    name,
                    email,
                    password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setIsError(true);
                setMessage(data.message ?? "No se pudo registrar el usuario.");
                return;
            }

            setMessage(data.message ?? "Usuario registrado correctamente.");
            setName("");
            setEmail("");
            setPassword("");

            setTimeout(() => {
                router.push("/signin");
            }, 1500);
        } catch (error) {
            console.error(error);
            setIsError(true);
            setMessage("No se pudo conectar con el servidor.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
            <section className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
                <h1 className="mb-2 text-center text-3xl font-bold text-gray-900">
                    Crear cuenta
                </h1>

                <p className="mb-6 text-center text-gray-600">
                    Registra tus datos para acceder con correo y contraseña.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="name"
                            className="mb-1 block font-medium text-gray-800"
                        >
                            Nombre
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                            placeholder="Ingresa tu nombre"
                            required
                        />
                    </div>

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
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                            placeholder="correo@ejemplo.com"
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
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
                            placeholder="Mínimo 8 caracteres"
                            minLength={8}
                            required
                        />
                    </div>

                    {message && (
                        <p
                            className={`rounded-lg px-4 py-3 text-sm ${isError
                                    ? "bg-red-100 text-red-700"
                                    : "bg-green-100 text-green-700"
                                }`}
                        >
                            {message}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-black px-4 py-3 font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                        {loading ? "Registrando..." : "Registrarse"}
                    </button>
                </form>

                <p className="mt-6 text-center text-gray-600">
                    ¿Ya tienes una cuenta?{" "}
                    <Link href="/signin" className="font-semibold text-black underline">
                        Iniciar sesión
                    </Link>
                </p>
            </section>
        </main>
    );
}