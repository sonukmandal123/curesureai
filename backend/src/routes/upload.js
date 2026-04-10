// routes/upload.js
import express from "express";
import admin from "../config/firebase.js";

const router = express.Router();

router.get("/test-upload", async (req, res) => {
    try {
        const bucket = admin.storage().bucket();

        const file = bucket.file("test.txt");

        await file.save("Hello from CureSure 🚀");

        res.json({ message: "File uploaded to Firebase ✅" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Upload failed ❌" });
    }
});

export default router;