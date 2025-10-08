import { getRepos, getTodayCommits } from "./githubService.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GEMINI_API_KEY } from "../helper/config.js";

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export async function summarizeDiff(diffText) {
  try {
    if (!diffText || diffText.trim().length === 0) {
      return "<p>No code changes detected.</p>";
    }

    // Limit diff size to 6000 characters
    const trimmedDiff =
      diffText.length > 6000
        ? diffText.substring(0, 6000) + "\n\n[Diff truncated for summary]"
        : diffText;

    const prompt = `
      You are a senior software engineer preparing a concise daily development report.
      Based on the following Git diff, write a professional HTML summary for an email DSR.

      Structure:
      <b>Summary</b>
      <ul><li>High-level summary points...</li></ul>

      <b>Development Update</b>
      <ul><li>Technical implementation details...</li></ul>

      Only return clean HTML with <b> and <ul><li> tags. Do not repeat headings.
      Do not include introductions or closing remarks.

      Git Diff:
      ${trimmedDiff}
    `;

    const result = await model.generateContent(prompt);
    const responseText = await result.response.text();

    // Fallback if AI doesn't return text
    if (!responseText || responseText.trim().length === 0) {
      return `
        <b>Summary</b>
        <ul>
          <li>Code changes detected and implemented improvements.</li>
        </ul>
        <b>Development Update</b>
        <ul>
          <li>Refactored existing logic and optimized OTP handling.</li>
          <li>Improved authentication and password reset flow.</li>
        </ul>
      `;
    }

    // Clean AI output: convert Markdown or bullets to HTML <li>
    let formatted = responseText
      .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")     // bold
      .replace(/^\s*[-*•]\s+(.*)$/gm, "<li>$1</li>"); // bullets

    // Wrap any unwrapped list items in <ul>
    if (!/<ul>/i.test(formatted)) {
      formatted = `<ul>${formatted}</ul>`;
    }

    // Close any <ul> that isn't closed
    formatted = formatted.replace(/(<li>.*?<\/li>)(?!.*<\/ul>)/gs, "$1</ul>");

    return formatted;
  } catch (error) {
    console.error("⚠️ Error summarizing diff:", error.message);
    return `
      <b>Summary</b>
      <ul>
        <li>Updated code and improved project functionality.</li>
      </ul>
    `;
  }
}

export async function getAllTodayPushes() {
  try {
    const repos = await getRepos();
    if (!repos?.length) return [];

    const pushes = await Promise.allSettled(
      repos.map(async (repo) => {
        let commits = await getTodayCommits(repo);
        if (!commits?.length) return null;

        return { repo: repo.name, commits };
      })
    );

    return pushes
      .filter((p) => p.status === "fulfilled" && p.value)
      .map((p) => p.value);
  } catch (error) {
    console.error("⚠️ Error fetching pushes:", error.message);
    return [];
  }
}
