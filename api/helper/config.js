import dotenv from "dotenv";

dotenv.config({ path: "./.env" });

export const {
  GMAIL_USER,
  GMAIL_PASS,
  RECEIVER_EMAIL,
  GITHUB_TOKEN,
  GITHUB_USERNAME,
  GEMINI_API_KEY
} = process.env;
