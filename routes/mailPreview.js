import express from "express";
import { getAllTodayPushes } from "../src/services/summarizeDiff.js";
import { generateDSR } from "../src/services/dsrTemplate.js";
import { sendDSRMail } from "../src/services/mailService.js";

const router = express.Router();
let lastGeneratedDSR = null;

router.get("/preview", async (req, res) => {
  try {
    const pushes = await getAllTodayPushes();
    const dsrHTML = generateDSR(pushes);
    lastGeneratedDSR = dsrHTML;
    res.render("emailPreview", {
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      summary: dsrHTML,
      receiverEmail: process.env.RECEIVER_EMAIL,
    });
  } catch (error) {
    console.error("⚠️ Error rendering preview:", error.message);
    res.status(500).send("Failed to generate preview");
  }
});

router.post("/send", async (req, res) => {
  try {
    const { password } = req.body;

    if (password !== process.env.DSR_PASSWORD) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized: Invalid password" });
    }

    if (!lastGeneratedDSR)
    return res.status(400).json({ success: false, message: "No DSR preview found" });

    await sendDSRMail(lastGeneratedDSR);
    lastGeneratedDSR = null;

    res.json({ success: true, message: "DSR email sent successfully" });
  } catch (err) {
    console.error("⚠️ Error sending email:", err.message);
    res.status(500).json({ success: false, message: "Failed to send DSR email" });
  }
});


export default router;
