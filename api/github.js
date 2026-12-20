// GitHub contribution calendar. Uses GITHUB_TOKEN (GraphQL) if set; otherwise a public contributions API.
const LEVELS = { NONE: 0, FIRST_QUARTER: 1, SECOND_QUARTER: 2, THIRD_QUARTER: 3, FOURTH_QUARTER: 4 };
async function viaToken(user, token) {
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `bearer ${token}`, "content-type": "application/json", "user-agent": "portfolio" },
    body: JSON.stringify({
      query: `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`,
      variables: { u: user },
    }),
  });
  const cal = (await r.json())?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new Error("no data");
  return cal.weeks.flatMap((w) => w.contributionDays).map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 }));
}
async function viaPublic(user) {
  const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
  const d = await r.json();
  if (!d?.contributions) throw new Error("no data");
  return d.contributions.map((x) => ({ date: x.date, count: x.count, level: x.level }));
}
export default async function handler(req, res) {
  const user = String(req.query.user || process.env.GITHUB_USERNAME || "").trim();
  if (!/^[A-Za-z0-9-]{1,39}$/.test(user)) return res.status(400).json({ error: "bad user" });
  try {
    const days = process.env.GITHUB_TOKEN ? await viaToken(user, process.env.GITHUB_TOKEN) : await viaPublic(user);
    days.sort((a, b) => a.date.localeCompare(b.date));
    const today = new Date().toISOString().slice(0, 10);
    const past = days.filter((d) => d.date <= today);
    let streak = 0;
    for (let i = past.length - 1; i >= 0; i--) {
      if (past[i].count > 0) streak++;
      else if (i === past.length - 1) continue; // today may not have commits yet
      else break;
    }
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({
      days, total: past.reduce((s, d) => s + d.count, 0), best: Math.max(0, ...past.map((d) => d.count)), streak,
    });
  } catch {
    return res.status(502).json({ error: "upstream" });
  }
}
