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
const img = readFileSync(awake ? "awake.jpg" : "sleep.jpg").toString("base64");

const sparks = [60, 120, 190, 610, 680, 740, 250, 560].map((x, i) =>
  `<path class="spark" style="animation-delay:${i * 0.4}s" d="M${x} 560q9-18 0-36q-9 18 0 36" fill="#6ff0ff"/>`).join("");
const zs = [0, 1, 2].map(i =>
  `<text class="z" style="animation-delay:${i}s" x="370" y="250" font-size="${30 + i * 10}" fill="#fff">z</text>`).join("");
const stars = [[100, 75], [72, 245], [715, 83], [508, 214], [150, 40], [745, 260]].map(([x, y], i) =>
  `<circle class="star" style="animation-delay:${i * 0.5}s" cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join("");

const label = awake ? `⚡ POWER LEVEL: ${streak}-day streak` : "Recharging... no streak yet";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
<style>
  text{font-family:Verdana,sans-serif;font-weight:bold}
  .cat{animation:breathe ${awake ? 3 : 5}s ease-in-out infinite;transform-origin:400px 520px}
  .star{animation:twinkle 3s ease-in-out infinite}
  .spark,.z{opacity:0}
  .spark{animation:rise 2.4s linear infinite}
  .z{animation:drift 3s ease-out infinite}
  @keyframes breathe{50%{transform:scale(1.025)}}
  @keyframes twinkle{50%{opacity:.1}}
  @keyframes rise{20%{opacity:.9}100%{opacity:0;transform:translateY(-300px)}}
  @keyframes drift{25%{opacity:1}100%{opacity:0;transform:translate(70px,-110px)}}
</style>
<clipPath id="card"><rect width="800" height="600" rx="28"/></clipPath>
<g clip-path="url(#card)">
  <image class="cat" width="800" height="600" href="data:image/jpeg;base64,${img}"/>
  ${stars}
  ${awake ? sparks : zs}
  <rect x="180" y="538" width="440" height="46" rx="23" fill="#120b35" opacity=".85"/>
  <text x="400" y="568" text-anchor="middle" font-size="22" fill="#fff">${label}</text>
</g>
</svg>`;

writeFileSync("cat.svg", svg);
console.log("streak:", streak);
