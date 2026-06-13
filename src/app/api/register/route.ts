import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(request: Request) {
    try {
        const body = await request.json();

        const name = String(body.name ?? "").trim();
        const email = String(body.email ?? "").trim().toLowerCase();
        const password = String(body.password ?? "");

        if (!name || !email || !password) {
            return NextResponse.json(
                { message: "Todos los campos son obligatorios." },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { message: "La contraseña debe tener al menos 8 caracteres." },
                { status: 400 }
            );
        }

        const { data: existingUser, error: searchError } = await supabaseAdmin
            .from("users")
            .select("id")
            .eq("email", email)
            .maybeSingle();

        if (searchError) {
            console.error("Error buscando usuario:", searchError);
            return NextResponse.json(
                { message: "No se pudo validar el correo." },
                { status: 500 }
            );
        }

        if (existingUser) {
            return NextResponse.json(
                { message: "El correo ya está registrado." },
                { status: 409 }
            );
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const { error: insertError } = await supabaseAdmin
            .from("users")
            .insert({
                name,
                email,
                password_hash: passwordHash,
            });

        if (insertError) {
            console.error("Error registrando usuario:", insertError);
            return NextResponse.json(
                { message: "No se pudo registrar el usuario." },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { message: "Usuario registrado correctamente." },
            { status: 201 }
        );
    } catch (error) {
        console.error("Error inesperado en registro:", error);

        return NextResponse.json(
            { message: "Ocurrió un error inesperado." },
            { status: 500 }
        );
    }
}