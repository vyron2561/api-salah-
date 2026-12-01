import {
    getHabousData,
    getLatestMonth,
    getHijriDate,
    formatGregorianDate
} from "@/lib/habousData";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const cityId = Number(searchParams.get("cityId") ?? 1);

        if (!Number.isInteger(cityId) || cityId < 1) {
            return Response.json(
                { message: "Invalid cityId." },
                { status: 400 }
            );
        }

        const data = await getHabousData();
        const month = getLatestMonth(data);

        const city = month.villes.find(
            item => item.c === cityId
        );

        if (!city) {
            return Response.json(
                {
                    message: "This city ID does not exist in official Habous data."
                },
                { status: 404 }
            );
        }

        const timings = city.h.map((times, index) => {
            const date = new Date(
                Date.UTC(
                    month.annee,
                    month.mois - 1,
                    index + 1
                )
            );

            const dateString = [
                date.getUTCFullYear(),
                String(date.getUTCMonth() + 1).padStart(2, "0"),
                String(date.getUTCDate()).padStart(2, "0")
            ].join("-");

            const gregorian = formatGregorianDate(dateString);

            const hijri = getHijriDate(
                dateString,
                data.hijri
            );

            return {
                date: {
                    readable: gregorian.readable,
                    formatedDate: gregorian.formatedDate,
                    gregorian: {
                        day: gregorian.day,
                        month: gregorian.monthLong,
                        year: gregorian.year
                    },
                    hijri: hijri || {
                        day: null,
                        month: null,
                        year: null
                    }
                },
                prayers: {
                    fajr: times[0],
                    sunrise: times[1],
                    dhuhr: times[2],
                    asr: times[3],
                    maghrib: times[4],
                    ishaa: times[5]
                }
            };
        });

        return Response.json({
            data: {
                city: {
                    ar: city.n,
                    fr: null
                },
                timings
            },
            coverage: {
                year: month.annee,
                month: month.mois,
                timezone: data.timezone,
                source: "Ministry of Habous and Islamic Affairs"
            }
        });
    } catch (error) {
        console.error("[Prayer Times]", error);

        return Response.json(
            {
                message: "Official Habous prayer times are currently unavailable."
            },
            { status: 503 }
        );
    }
}
