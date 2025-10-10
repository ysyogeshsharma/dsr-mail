import axios from "axios";
import {summarizeDiff} from './summarizeDiff.js'
import { GITHUB_TOKEN, GITHUB_USERNAME } from "../helper/config.js";
const githubHeaders = {
  "User-Agent": "Node.js App",
  Authorization: `token ${GITHUB_TOKEN}`,
};

export async function getRepos() {
  const repos = [];
  let page = 1;
  try {
    while (true) {
      const { data } = await axios.get(
        `https://api.github.com/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&per_page=100&page=${page}`,
        { headers: githubHeaders }
      );
      if (!data.length) break;
      repos.push(...data);
      page++;
    }
  } catch (error) {
    console.error("❌ Error fetching repos:", error.message);
  }

  return repos;
}

export async function getTodayCommits(repo) {
  const since = new Date();
  // since.setDate(since.getDate()-1);
  since.setUTCHours(0, 0, 0, 0);
  const sinceISO = since.toISOString();
  try {
    const { data } = await axios.get(
      `https://api.github.com/repos/${repo.full_name}/commits?since=${sinceISO}`,
      { headers: githubHeaders }
    );

    const userCommits = data.filter(
      (c) =>
        c.author?.login?.toLowerCase() === GITHUB_USERNAME.toLowerCase() ||
        c.commit.author.email.includes(GITHUB_USERNAME)
    );

    if (!userCommits.length) return null;

    let combinedDiffs = "";

    for (const commit of userCommits) {
      try {
        const { data: commitData } = await axios.get(commit.url, {
          headers: githubHeaders,
        });

        const commitDiff = commitData.files
          ?.map((f) => f.patch)
          .filter(Boolean)
          .join("\n");

        if (commitDiff) combinedDiffs += commitDiff + "\n\n";
      } catch (err) {
        console.error(`⚠️ Error fetching commit diff for ${repo.full_name}:`, err.message);
      }
    }

    if (!combinedDiffs) return null;

    const finalSummary = await summarizeDiff(combinedDiffs);
    return finalSummary;
  } catch (error) {
    if (error.response?.status !== 409) {
      console.error(`⚠️ Error fetching commits for ${repo.full_name}:`, error.message);
    }
    return null;
  }
}