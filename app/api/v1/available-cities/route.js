import {
    getHabousData,
    getLatestMonth,
    getCityList
} from "@/lib/habousData";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const data = await getHabousData();
        const month = getLatestMonth(data);

        return Response.json({
            cities: getCityList(month),
            coverage: {
                year: month.annee,
                month: month.mois,
                timezone: data.timezone
            }
        });
    } catch (error) {
        console.error("[Available Cities]", error);

        return Response.json(
            {
                message: "Official Habous city data is currently unavailable."
            },
            { status: 503 }
        );
    }
}
