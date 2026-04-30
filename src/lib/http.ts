import { NextResponse } from "next/server";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ data }, init);
}

export function created<T>(data: T) {
  return ok(data, { status: 201 });
}

export function badRequest(message: string, details?: unknown) {
  return NextResponse.json({ error: { message, details } }, { status: 400 });
}

export function unauthorized(message = "Authentication required") {
  return NextResponse.json({ error: { message } }, { status: 401 });
}

export function forbidden(message = "Admin access required") {
  return NextResponse.json({ error: { message } }, { status: 403 });
}

export function notFound(message = "Resource not found") {
  return NextResponse.json({ error: { message } }, { status: 404 });
}

export async function readJson<T>(request: Request) {
  try {
    return (await request.json()) as Partial<T>;
  } catch {
    return undefined;
  }
}
