import { NextResponse } from "next/server";
import { UserError } from "./users";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof UserError) return json({ error: e.message }, 400);
    console.error(e);
    return json({ error: "Щось пішло не так. Спробуй ще раз." }, 500);
  }
}

export async function body<T>(req: Request): Promise<Partial<T>> {
  try {
    return (await req.json()) as Partial<T>;
  } catch {
    return {};
  }
}
