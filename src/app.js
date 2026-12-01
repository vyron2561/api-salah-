import express from "express";
import path from "node:path";
import cors from "cors";
import { fileURLToPath } from "node:url";
import swaggerUi from "swagger-ui-express";

import AvailableCitiesRoute from "./routes/available-cities.js";
import PrayerTimesRoute from "./routes/prayer-times.js";
import { initializeHabousData } from "./lib/habousData.js";
import openapi from "./docs/openapi.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api-docs.json", (req, res) => {
    res.json(openapi);
});

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(openapi, {
        explorer: true,
        customSiteTitle: "Habous API Documentation",
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true
        }
    })
);

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/v1/health", (req, res) => {
    res.json({
        status: "ok",
        service: "Habous Prayer Times API"
    });
});

app.use("/api/v1/", AvailableCitiesRoute);
app.use("/api/v1/", PrayerTimesRoute);

initializeHabousData().catch(error => {
    console.error("[Habous] Initialization error:", error);
});

export default app;
