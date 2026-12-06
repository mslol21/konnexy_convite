import { NextResponse } from "next/server";
import {
  createOperatorToken,
  getSessionCookieOptions,
  OPERATOR_COOKIE_NAME,
  verifyOperatorCredentials,
} from "@/lib/auth";
import { ConfigurationError } from "@/lib/env-check";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";

    if (!verifyOperatorCredentials(email, password)) {
      return NextResponse.json(
        { error: "E-mail ou senha do operador inválidos." },
        { status: 401 }
      );
    }

    const token = createOperatorToken(email);
    const response = NextResponse.json({ ok: true, email: email.toLowerCase() });
    response.cookies.set(OPERATOR_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch (err) {
    if (err instanceof ConfigurationError) {
      return NextResponse.json(
        { error: err.message, missingVariables: err.missingVariables },
        { status: err.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Não foi possível processar o login." },
      { status: 400 }
    );
  }
}
