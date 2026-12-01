export const runtime = "nodejs";

export async function GET() {
    return Response.json({
        status: "ok",
        service: "Habous Prayer Times API"
    });
}
