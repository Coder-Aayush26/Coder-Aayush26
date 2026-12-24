// Builds cat.svg from your GitHub contribution streak. No npm packages needed.
import { readFileSync, writeFileSync } from "node:fs";

async function getStreak() {
  if (process.env.DEMO) return Number(process.env.DEMO);
  const query = `query($login:String!){user(login:$login){contributionsCollection{
    contributionCalendar{weeks{contributionDays{contributionCount}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` },
    body: JSON.stringify({ query, variables: { login: process.env.GH_USER } }),
  });
  const json = await res.json();
  if (!json.data?.user) throw new Error(JSON.stringify(json));
  const days = json.data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap(w => w.contributionDays).reverse();
  if (days[0]?.contributionCount === 0) days.shift(); // today isn't over yet
  const end = days.findIndex(d => d.contributionCount === 0);
  return end === -1 ? days.length : end;
}

const streak = await getStreak();
const awake = streak > 0;
const img = readFileSync(awake ? "awake.webp" : "sleep.webp").toString("base64");
const label = awake ? `⚡ POWER LEVEL: ${streak}-day streak` : "Recharging... no streak yet";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
<clipPath id="card"><rect width="640" height="360" rx="20"/></clipPath>
<g clip-path="url(#card)">
  <image width="640" height="360" href="data:image/webp;base64,${img}"/>
  <rect x="140" y="318" width="360" height="34" rx="17" fill="#120b35" opacity=".85"/>
  <text x="320" y="341" text-anchor="middle" font-family="Verdana,sans-serif" font-weight="bold" font-size="16" fill="#fff">${label}</text>
</g>
</svg>`;

writeFileSync("cat.svg", svg);
console.log("streak:", streak);
