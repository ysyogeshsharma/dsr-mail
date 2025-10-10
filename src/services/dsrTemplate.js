export function generateDSR(pushes) {
  let highlightText = pushes
    .map((p, i) => {
      // p.commits is now a single HTML string
      const cleanCommits = p.commits
        ? p.commits
            .replace(/```html|```/g, "")
            .replace(/\*\*/g, "")
            .replace(/\*/g, "")
            .replace(/\n{2,}/g, "\n")
            .replace(/<br\s*\/?>/gi, "")
            .replace(/•\s*/g, "")
            .trim()
        : "No updates for today";

      return `
        <div style="margin-bottom:16px;">
          <p style="margin:0;"><b>${i + 1}. Project:</b> ${p.repo}</p>
          <div style="margin-left:16px; margin-top:4px; line-height:1.5;">
            ${cleanCommits
              .split("\n")
              .map((line) =>
                line.trim()
                  ? `<p style="margin:4px 0;">${line}</p>`
                  : ""
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");

  if (!highlightText.trim()) {
    highlightText = `<p>1. Code review and internal updates</p>`;
  }

  return `
  <div style="font-family:Arial, sans-serif; color:#222; line-height:1.6;">
    <p style="margin:0 0 8px 0;"><b>Today I'm working</b></p>

    <p style="margin:0 0 6px 0;"><b>Highlight</b></p>
    ${highlightText}

    <p style="margin:12px 0 6px 0;"><b>Lowlight</b></p>
    <p style="margin:0;">1. None</p>

    <p style="margin:12px 0 6px 0;"><b>Next Day Assignment</b></p>
    <p style="margin:0;">1. Continue pending tasks and review today's changes.</p>

    <br/>
    <p style="margin:0;">
      --<br/>
      <b>Thanks & Regards</b><br/>
      Yogesh Sharma<br/>
      Associate Software Engineer Grade-2<br/>
      ENS Enterprises Pvt. Ltd.<br/>
      B-16, Second Floor, Sector 63, Noida<br/>
      <b>M :</b> +91-9810718461<br/>
      <b>E :</b> yogesh.sharma@ens.enterprises<br/>
      <b>W :</b> <a href="https://www.ens.enterprises/" target="_blank">https://www.ens.enterprises/</a><br/>
      <b>L :</b> <a href="https://linkedin.com/in/ysyogeshsharma" target="_blank">linkedin.com/in/ysyogeshsharma</a>
    </p>
  </div>
  `;
}
