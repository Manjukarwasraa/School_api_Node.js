const express = require("express");
const router = express.Router();
const db = require("../db");


// 1. ADD SCHOOL API
router.post("/addSchool", async (req, res) => {
    try {
        const { name, address, latitude, longitude } = req.body;

        // Validation
        if (!name || !address || latitude == null || longitude == null) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (isNaN(latitude) || isNaN(longitude)) {
            return res.status(400).json({
                success: false,
                message: "Latitude and Longitude must be numbers"
            });
        }

        const query = `
            INSERT INTO schools (name, address, latitude, longitude)
            VALUES (?, ?, ?, ?)
        `;

        await db.execute(query, [name, address, latitude, longitude]);

        res.status(201).json({
            success: true,
            message: "School added successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error
        });
    }
});


// 2. LIST SCHOOLS API
router.get("/listSchools", async (req, res) => {
    try {
        const { lat, lng } = req.query;

        if (!lat || !lng) {
            return res.status(400).json({
                success: false,
                message: "Latitude and Longitude required"
            });
        }

        const userLat = parseFloat(lat);
        const userLng = parseFloat(lng);

        const [schools] = await db.execute("SELECT * FROM schools");

        // Distance calculation
        const getDistance = (lat1, lon1, lat2, lon2) => {
            return Math.sqrt(
                Math.pow(lat1 - lat2, 2) +
                Math.pow(lon1 - lon2, 2)
            );
        };

        const sortedSchools = schools.map(school => {
            const distance = getDistance(
                userLat,
                userLng,
                school.latitude,
                school.longitude
            );

            return { ...school, distance };
        }).sort((a, b) => a.distance - b.distance);

        res.json({
            success: true,
            count: sortedSchools.length,
            data: sortedSchools
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Server Error",
            error
        });
    }
});

module.exports = router;