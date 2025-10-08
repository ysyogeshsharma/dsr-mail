import express from "express";
import { getAllTodayPushes } from "../services/summarizeDiff.js";
import { generateDSR } from "../services/dsrTemplate.js";
import { sendDSRMail } from "../services/mailService.js";

const router = express.Router();

// ✅ PREVIEW ROUTE
router.get("/preview", async (req, res) => {
  try {
    const pushes = await getAllTodayPushes();
    const dsrHTML = generateDSR(pushes);

    res.render("emailPreview", {
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      summary: dsrHTML,
    });
  } catch (error) {
    console.error("⚠️ Error rendering preview:", error.message);
    res.status(500).send("Failed to generate preview");
  }
});

// ✅ SEND MAIL ROUTE
router.post("/send", async (req, res) => {
  try {
    const { password } = req.body;

    if (password !== process.env.DSR_PASSWORD) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: Invalid password" });
    }

    const pushes = await getAllTodayPushes();
    const report = generateDSR(pushes);

    await sendDSRMail(report);

    res.json({ success: true, message: "DSR email sent successfully" });
  } catch (err) {
    console.error("⚠️ Error sending email:", err.message);
    res.status(500).json({ success: false, message: "Failed to send DSR email" });
  }
});


export default router;
