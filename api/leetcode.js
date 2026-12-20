// Live LeetCode stats via LeetCode's public GraphQL endpoint (server-side, so no CORS problem).
const QUERY = `query($u:String!){
  allQuestionsCount{difficulty count}
  matchedUser(username:$u){profile{ranking} submitStatsGlobal{acSubmissionNum{difficulty count}}}
  userContestRanking(username:$u){rating attendedContestsCount}
  recentAcSubmissionList(username:$u,limit:5){title titleSlug}
}`;
export default async function handler(req, res) {
  const user = String(req.query.user || process.env.LEETCODE_USERNAME || "").trim();
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(user)) return res.status(400).json({ error: "bad user" });
  try {
    const r = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: { "content-type": "application/json", referer: "https://leetcode.com" },
      body: JSON.stringify({ query: QUERY, variables: { u: user } }),
    });
    const d = (await r.json())?.data;
    if (!d?.matchedUser) return res.status(404).json({ error: "user not found" });
    const ac = Object.fromEntries(d.matchedUser.submitStatsGlobal.acSubmissionNum.map((x) => [x.difficulty, x.count]));
    const tot = Object.fromEntries(d.allQuestionsCount.map((x) => [x.difficulty, x.count]));
    res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
    return res.status(200).json({
      solved: ac.All || 0, easy: ac.Easy || 0, medium: ac.Medium || 0, hard: ac.Hard || 0,
      totalEasy: tot.Easy, totalMedium: tot.Medium, totalHard: tot.Hard,
      ranking: d.matchedUser.profile.ranking,
      rating: d.userContestRanking?.rating || null,
      contests: d.userContestRanking?.attendedContestsCount || 0,
      recent: (d.recentAcSubmissionList || []).map((x) => ({ title: x.title, slug: x.titleSlug })),
    });
  } catch {
    return res.status(502).json({ error: "upstream" });
  }
}
