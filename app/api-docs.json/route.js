import openapi from "@/lib/openapi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    return Response.json(openapi);
}
