import nodemailer from 'nodemailer';
import {GMAIL_USER, GMAIL_PASS, RECEIVER_EMAIL} from "../helper/config.js";
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_PASS,
  },
});

export async function sendDSRMail(report) {
  const date = new Date();
  const formattedDate = `${String(date.getDate()).padStart(2, "0")}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${date.getFullYear()}`;

  const mailOptions = {
    from: GMAIL_USER,
    to: RECEIVER_EMAIL,
    subject: `[DSR]: ${formattedDate}`,
    html: report,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ DSR email sent for ${formattedDate}`);
  } catch (error) {
    console.error("❌ Email failed:", error.message);
  }
}