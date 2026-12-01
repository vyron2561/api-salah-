export async function register() {
    if (process.env.NEXT_RUNTIME !== "nodejs") {
        return;
    }

    if (globalThis.__HABOUS_DATA_INITIALIZED__) {
        return;
    }

    globalThis.__HABOUS_DATA_INITIALIZED__ = true;

    const { initializeHabousData } = await import(
        "./lib/habousData.js"
    );

    await initializeHabousData();

    console.log("[Habous] Automatic data refresh initialized.");
}
