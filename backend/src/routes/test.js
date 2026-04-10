// routes/test.js
import express from "express";
import Test from "../models/Test.js";

const router = express.Router();

router.get("/test-db", async (req, res) => {
    const data = await Test.create({ name: "CureSure Test" });
    res.json(data);
});

export default router;