import express from "express";

import {
    getHabousData,
    getLatestMonth,
    getCityList
} from "../lib/habousData.js";

const router = express.Router();

router.get("/available-cities", async (req, res) => {
    try {
        const data = await getHabousData();
        const month = getLatestMonth(data);

        res.status(200).json({
            cities: getCityList(month),
            coverage: {
                year: month.annee,
                month: month.mois,
                timezone: data.timezone
            }
        });
    } catch (error) {
        console.error("[Available Cities]", error);

        res.status(503).json({
            message: "Official Habous city data is currently unavailable."
        });
    }
});

export default router;
