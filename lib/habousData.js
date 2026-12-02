import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import https from "node:https";
import tls from "node:tls";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SECTIGO_INTERMEDIATE_CA = `-----BEGIN CERTIFICATE-----
MIIGTDCCBDSgAwIBAgIQOXpmzCdWNi4NqofKbqvjsTANBgkqhkiG9w0BAQwFADBf
MQswCQYDVQQGEwJHQjEYMBYGA1UEChMPU2VjdGlnbyBMaW1pdGVkMTYwNAYDVQQD
Ey1TZWN0aWdvIFB1YmxpYyBTZXJ2ZXIgQXV0aGVudGljYXRpb24gUm9vdCBSNDYw
HhcNMjEwMzIyMDAwMDAwWhcNMzYwMzIxMjM1OTU5WjBgMQswCQYDVQQGEwJHQjEY
MBYGA1UEChMPU2VjdGlnbyBMaW1pdGVkMTcwNQYDVQQDEy5TZWN0aWdvIFB1Ymxp
YyBTZXJ2ZXIgQXV0aGVudGljYXRpb24gQ0EgRFYgUjM2MIIBojANBgkqhkiG9w0B
AQEFAAOCAY8AMIIBigKCAYEAljZf2HIz7+SPUPQCQObZYcrxLTHYdf1ZtMRe7Yeq
RPSwygz16qJ9cAWtWNTcuICc++p8Dct7zNGxCpqmEtqifO7NvuB5dEVexXn9RFFH
12Hm+NtPRQgXIFjx6MSJcNWuVO3XGE57L1mHlcQYj+g4hny90aFh2SCZCDEVkAja
EMMfYPKuCjHuuF+bzHFb/9gV8P9+ekcHENF2nR1efGWSKwnfG5RawlkaQDpRtZTm
M64TIsv/r7cyFO4nSjs1jLdXYdz5q3a4L0NoabZfbdxVb+CUEHfB0bpulZQtH1Rv
38e/lIdP7OTTIlZh6OYL6NhxP8So0/sht/4J9mqIGxRFc0/pC8suja+wcIUna0HB
pXKfXTKpzgis+zmXDL06ASJf5E4A2/m+Hp6b84sfPAwQ766rI65mh50S0Di9E3Pn
2WcaJc+PILsBmYpgtmgWTR9eV9otfKRUBfzHUHcVgarub/XluEpRlTtZudU5xbFN
xx/DgMrXLUAPaI60fZ6wA+PTAgMBAAGjggGBMIIBfTAfBgNVHSMEGDAWgBRWc1hk
lfmSGrASKgRieaFAFYghSTAdBgNVHQ4EFgQUaMASFhgOr872h6YyV6NGUV3LBycw
DgYDVR0PAQH/BAQDAgGGMBIGA1UdEwEB/wQIMAYBAf8CAQAwHQYDVR0lBBYwFAYI
KwYBBQUHAwEGCCsGAQUFBwMCMBsGA1UdIAQUMBIwBgYEVR0gADAIBgZngQwBAgEw
VAYDVR0fBE0wSzBJoEegRYZDaHR0cDovL2NybC5zZWN0aWdvLmNvbS9TZWN0aWdv
UHVibGljU2VydmVyQXV0aGVudGljYXRpb25Sb290UjQ2LmNybDCBhAYIKwYBBQUH
AQEEeDB2ME8GCCsGAQUFBzAChkNodHRwOi8vY3J0LnNlY3RpZ28uY29tL1NlY3Rp
Z29QdWJsaWNTZXJ2ZXJBdXRoZW50aWNhdGlvblJvb3RSNDYucDdjMCMGCCsGAQUF
BzABhhdodHRwOi8vb2NzcC5zZWN0aWdvLmNvbTANBgkqhkiG9w0BAQwFAAOCAgEA
YtOC9Fy+TqECFw40IospI92kLGgoSZGPOSQXMBqmsGWZUQ7rux7cj1du6d9rD6C8
ze1B2eQjkrGkIL/OF1s7vSmgYVafsRoZd/IHUrkoQvX8FZwUsmPu7amgBfaY3g+d
q1x0jNGKb6I6Bzdl6LgMD9qxp+3i7GQOnd9J8LFSietY6Z4jUBzVoOoz8iAU84OF
h2HhAuiPw1ai0VnY38RTI+8kepGWVfGxfBWzwH9uIjeooIeaosVFvE8cmYUB4TSH
5dUyD0jHct2+8ceKEtIoFU/FfHq/mDaVnvcDCZXtIgitdMFQdMZaVehmObyhRdDD
4NQCs0gaI9AAgFj4L9QtkARzhQLNyRf87Kln+YU0lgCGr9HLg3rGO8q+Y4ppLsOd
unQZ6ZxPNGIfOApbPVf5hCe58EZwiWdHIMn9lPP6+F404y8NNugbQixBber+x536
WrZhFZLjEkhp7fFXf9r32rNPfb74X/U90Bdy4lzp3+X1ukh1BuMxA/EEhDoTOS3l
7ABvc7BYSQubQ2490OcdkIzUh3ZwDrakMVrbaTxUM2p24N6dB+ns2zptWCva6jzW
r8IWKIMxzxLPv5Kt3ePKcUdvkBU/smqujSczTzzSjIoR5QqQA6lN1ZRSnuHIWCvh
JEltkYnTAH41QJ6SAWO66GrrUESwN/cgZzL4JLEqz1Y=
-----END CERTIFICATE-----`;

const HABOUS_HTTPS_AGENT = new https.Agent({
    ca: [...tls.rootCertificates, SECTIGO_INTERMEDIATE_CA]
});

const BASE_URL = "https://habous.gov.ma";
const DATA_DIR = path.join(__dirname, "data");
const CACHE_FILE = path.join(DATA_DIR, "habous-cache.json");

const REFRESH_INTERVAL = 6 * 60 * 60 * 1000;

let snapshot = null;
let refreshPromise = null;
let lastRefreshAttemptAt = 0;
const RETRY_INTERVAL = 10 * 60 * 1000;

async function readCache() {
    try {
        const content = await fs.readFile(CACHE_FILE, "utf8");
        const data = JSON.parse(content);

        if (
            Array.isArray(data.months) &&
            data.months.length > 0 &&
            data.hijri
        ) {
            snapshot = data;
            console.log("[Habous] Local cache loaded.");
            return true;
        }
    } catch {
        // Cache does not exist or is invalid.
    }

    return false;
}

function fetchText(url, redirectCount = 0) {
    return new Promise((resolve, reject) => {
        let target;

        try {
            target = new URL(url);
        } catch {
            reject(new Error(`Invalid Habous URL: ${url}`));
            return;
        }

        const isOfficialHost =
            target.hostname === "habous.gov.ma" ||
            target.hostname.endsWith(".habous.gov.ma");

        if (target.protocol !== "https:" || !isOfficialHost) {
            reject(new Error(`Blocked non-official Habous URL: ${url}`));
            return;
        }

        const request = https.get(target, {
            agent: HABOUS_HTTPS_AGENT,
            headers: {
                "User-Agent": "Mozilla/5.0 HabousPrayerAPI/1.0",
                "Accept": "*/*"
            }
        }, response => {
            const status = response.statusCode ?? 0;

            if (status >= 300 && status < 400 && response.headers.location) {
                response.resume();

                if (redirectCount >= 5) {
                    reject(new Error(`Too many Habous redirects: ${url}`));
                    return;
                }

                const nextUrl = new URL(response.headers.location, target);
                fetchText(nextUrl.href, redirectCount + 1).then(resolve, reject);
                return;
            }

            if (status < 200 || status >= 300) {
                response.resume();
                reject(new Error(`Habous HTTP ${status}: ${url}`));
                return;
            }

            let body = "";
            response.setEncoding("utf8");
            response.on("data", chunk => { body += chunk; });
            response.on("end", () => resolve(body));
            response.on("error", reject);
        });

        request.setTimeout(30000, () => {
            request.destroy(new Error(`Habous request timed out: ${url}`));
        });
        request.on("error", reject);
    });
}

function extractMonthlyData(source, filename) {
    const context = {
        window: {}
    };

    vm.runInNewContext(
        source,
        context,
        {
            timeout: 3000,
            filename
        }
    );

    const months = context.window.HORAIRES_MOIS;

    if (!Array.isArray(months) || months.length === 0) {
        throw new Error(`Invalid monthly data: ${filename}`);
    }

    const month = months[0];

    if (
        !Number.isInteger(month.annee) ||
        !Number.isInteger(month.mois) ||
        month.fuseau !== "GMT" ||
        !Array.isArray(month.villes) ||
        month.villes.length === 0
    ) {
        throw new Error(`Invalid month structure: ${filename}`);
    }

    for (const city of month.villes) {
        if (
            !Number.isInteger(city.c) ||
            typeof city.n !== "string" ||
            !Array.isArray(city.h) ||
            city.h.length === 0
        ) {
            throw new Error(`Invalid city in ${filename}`);
        }

        for (const day of city.h) {
            if (
                !Array.isArray(day) ||
                day.length !== 6 ||
                !day.every(time =>
                    typeof time === "string" &&
                    /^\d{2}:\d{2}$/.test(time)
                )
            ) {
                throw new Error(
                    `Invalid prayer times for ${city.n}`
                );
            }
        }
    }

    return month;
}

function extractHijriData(source) {
    const context = {
        window: {}
    };

    vm.runInNewContext(
        source,
        context,
        {
            timeout: 3000,
            filename: "hijri.js"
        }
    );

    const hijri = context.window.HIJRI;

    if (
        !hijri ||
        !Array.isArray(hijri.noms) ||
        !Array.isArray(hijri.mois)
    ) {
        throw new Error("Invalid Hijri data.");
    }

    return hijri;
}

function validateMonthConsistency(months) {
    const reference = months[0];

    const referenceCities = new Map(
        reference.villes.map(city => [city.c, city.n])
    );

    for (const month of months) {
        const ids = new Set();

        for (const city of month.villes) {
            if (ids.has(city.c)) {
                throw new Error(
                    `Duplicate city ID ${city.c} in ${month.annee}-${month.mois}`
                );
            }

            ids.add(city.c);

            if (!referenceCities.has(city.c)) {
                throw new Error(
                    `Unexpected city ID ${city.c}`
                );
            }
        }
    }
}

async function downloadOfficialData() {
    console.log("[Habous] Checking official website...");

    const homepage = await fetchText(
        `${BASE_URL}/?lang=ar`
    );

    const scripts = [
        ...homepage.matchAll(
            /<script[^>]+src=["']([^"']+)["']/gi
        )
    ].map(match => match[1]);

    const monthlyScripts = [
        ...new Set(
            scripts.filter(src =>
                /(?:^|\/)data\/horaires-\d{4}-\d{2}\.js(?:\?|$)/i.test(src)
            )
        )
    ];

    // The maintenance homepage may still expose an older monthly script.
    // Probe the current month's official filename and accept it only after validation.
    const now = new Date();
    const currentMonthFile = "/data/horaires-" +
        now.getUTCFullYear() + "-" +
        String(now.getUTCMonth() + 1).padStart(2, "0") + ".js";

    if (!monthlyScripts.some(src => src.includes(currentMonthFile))) {
        monthlyScripts.push(currentMonthFile);
    }

    const hijriScript = scripts.find(src =>
        /(?:^|\/)data\/hijri\.js(?:\?|$)/i.test(src)
    );

    if (monthlyScripts.length === 0) {
        throw new Error("Could not discover official monthly files.");
    }

    console.log(
        `[Habous] Found ${monthlyScripts.length} monthly files.`
    );

    const months = [];

    for (const script of monthlyScripts) {
        const url = new URL(script, BASE_URL).href;

        try {
            console.log(`[Habous] Downloading ${url}`);

            const source = await fetchText(url);
            const filename = path.basename(new URL(url).pathname);
            const month = extractMonthlyData(source, filename);

            // Never accept a file whose embedded month disagrees with its filename.
            const match = filename.match(/horaires-(\d{4})-(\d{2})\.js$/i);
            if (match && (month.annee !== Number(match[1]) || month.mois !== Number(match[2]))) {
                throw new Error(`Month mismatch in ${filename}`);
            }

            months.push(month);
        } catch (error) {
            console.warn(`[Habous] Skipping unavailable monthly file ${url}:`, error.message);
        }
    }

    if (months.length === 0) {
        throw new Error("No valid official monthly data files could be downloaded.");
    }

    months.sort((a, b) =>
        (a.annee * 100 + a.mois) -
        (b.annee * 100 + b.mois)
    );

    validateMonthConsistency(months);

    // The maintenance landing page may omit hijri.js even while monthly data
    // files remain available. Keep the last validated Hijri calendar in that case.
    let hijri = snapshot?.hijri ?? null;

    if (hijriScript) {
        try {
            const hijriUrl = new URL(hijriScript, BASE_URL).href;
            const hijriSource = await fetchText(hijriUrl);
            hijri = extractHijriData(hijriSource);
        } catch (error) {
            console.warn("[Habous] Could not refresh Hijri data; retaining previous calendar:", error.message);
        }
    }

    if (!hijri) {
        throw new Error("No valid Hijri calendar is available.");
    }

    const currentYear = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth() + 1;
    const hasCurrentMonth = months.some(month =>
        month.annee === currentYear && month.mois === currentMonth
    );

    // Do not replace the cache with an older month when the current official
    // monthly file is temporarily unavailable.
    if (!hasCurrentMonth) {
        throw new Error(`Official data for ${currentYear}-${String(currentMonth).padStart(2, "0")} is not available yet.`);
    }

    const result = {
        source: BASE_URL,
        timezone: "GMT",
        updatedAt: new Date().toISOString(),
        months,
        hijri
    };

    // Keep the fresh data in memory first.
    // Serverless platforms may provide a read-only filesystem.
    snapshot = result;

    try {
        await fs.mkdir(DATA_DIR, { recursive: true });

        const temporaryFile = `${CACHE_FILE}.tmp`;

        await fs.writeFile(
            temporaryFile,
            JSON.stringify(result),
            "utf8"
        );

        await fs.rename(temporaryFile, CACHE_FILE);
    } catch (error) {
        console.warn(
            "[Habous] Could not persist cache; using in-memory data:",
            error.message
        );
    }

    console.log(
        `[Habous] Updated successfully: ${months.length} months, ${months[months.length - 1].villes.length} cities.`
    );

    return result;
}

export async function refreshHabousData() {
    if (refreshPromise) {
        return refreshPromise;
    }

    refreshPromise = downloadOfficialData()
        .finally(() => {
            refreshPromise = null;
        });

    return refreshPromise;
}

export async function getHabousData() {
    if (!snapshot) {
        await readCache();
    }

    const now = new Date();
    const currentYear = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth() + 1;

    const hasCurrentMonth = Boolean(snapshot?.months?.some(month =>
        month.annee === currentYear && month.mois === currentMonth
    ));

    const cacheAge = snapshot?.updatedAt
        ? now.getTime() - new Date(snapshot.updatedAt).getTime()
        : Number.POSITIVE_INFINITY;

    const cacheIsOld = !Number.isFinite(cacheAge) ||
        cacheAge < 0 ||
        cacheAge >= REFRESH_INTERVAL;

    // A recently written cache can still contain an obsolete month.
    const needsRefresh = !snapshot || cacheIsOld || !hasCurrentMonth;
    const retryAllowed = now.getTime() - lastRefreshAttemptAt >= RETRY_INTERVAL;

    if (needsRefresh && retryAllowed) {
        lastRefreshAttemptAt = now.getTime();
        try {
            await refreshHabousData();
        } catch (error) {
            console.error("[Habous] Refresh failed; retaining last valid cache:", error.message);
        }
    }

    if (!snapshot) {
        throw new Error("Official Habous data is unavailable.");
    }

    return snapshot;
}

export function getLatestMonth(data) {
    const today = new Date();

    const currentYear = today.getUTCFullYear();
    const currentMonth = today.getUTCMonth() + 1;

    const matchingMonth = data.months.find(month =>
        month.annee === currentYear &&
        month.mois === currentMonth
    );

    if (!matchingMonth) {
        throw new Error(
            `No official prayer timetable for ${currentYear}-${String(currentMonth).padStart(2, "0")} is available.`
        );
    }

    return matchingMonth;
}

export function getHijriDate(dateString, hijri) {
    const starts = hijri.mois
        .filter(item => item.debut <= dateString)
        .sort((a, b) =>
            a.debut.localeCompare(b.debut)
        );

    if (starts.length === 0) {
        return null;
    }

    const current = starts[starts.length - 1];

    const next = hijri.mois
        .filter(item => item.debut > current.debut)
        .sort((a, b) =>
            a.debut.localeCompare(b.debut)
        )[0];

    const startDate = new Date(
        `${current.debut}T00:00:00Z`
    );

    const targetDate = new Date(
        `${dateString}T00:00:00Z`
    );

    const day = Math.floor(
        (targetDate - startDate) / 86400000
    ) + 1;

    if (
        current.duree !== null &&
        day > current.duree
    ) {
        return null;
    }

    if (next && dateString >= next.debut) {
        return null;
    }

    return {
        day,
        month: hijri.noms[current.mois - 1] ?? null,
        year: current.annee
    };
}

export function formatGregorianDate(dateString) {
    const date = new Date(
        `${dateString}T00:00:00Z`
    );

    const day = date.getUTCDate();
    const year = date.getUTCFullYear();

    const monthShort = new Intl.DateTimeFormat(
        "en",
        {
            month: "short",
            timeZone: "UTC"
        }
    ).format(date).toLowerCase();

    const monthLong = new Intl.DateTimeFormat(
        "en",
        {
            month: "long",
            timeZone: "UTC"
        }
    ).format(date);

    return {
        day,
        monthShort,
        monthLong,
        year,
        readable: `${day} ${monthShort} ${year}`,
        formatedDate: `${day}-${monthShort}-${year}`
    };
}

export function getCityList(month) {
    return month.villes.map(city => ({
        id: city.c,
        arabicCityName: city.n,
        frenchCityName: null,
        ar: city.n,
        fr: null
    }));
}

export async function initializeHabousData() {
    await readCache();

    try {
        await refreshHabousData();
    } catch (error) {
        console.error(
            "[Habous] Initial refresh failed:",
            error.message
        );

        if (!snapshot) {
            console.error(
                "[Habous] No valid local cache is available."
            );
        }
    }

    setInterval(async () => {
        try {
            await refreshHabousData();
        } catch (error) {
            console.error(
                "[Habous] Scheduled refresh failed:",
                error.message
            );
        }
    }, REFRESH_INTERVAL).unref();
}
