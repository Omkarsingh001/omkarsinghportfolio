// Vercel serverless function: AI assistant grounded in Omkar's resume.
// Needs env var ANTHROPIC_API_KEY (set in Vercel > Settings > Environment Variables).
const FACTS = `Omkar Singh, B.E. Computer Science, Chandigarh University (2024-present), CGPA 7.73, 40% merit scholarship, top 10% AMCAT, Fast Learner Batch.
Projects: HireForge AI (React, Node, Express, MongoDB, JWT with HTTP-only cookies and token blacklisting, Gemini API, Puppeteer PDF export; deployed on Vercel, Render, MongoDB Atlas). CineBook (Spring Boot, React/Vite, MySQL, Flyway, JPA/Hibernate, Razorpay test mode, Docker Compose, Vercel).
Skills: Java, C, C++, Python (basic), Spring Boot, REST, MySQL, indexing, React, Docker, Git, Postman, DSA, OOP, OS, Networks.
Certifications: NPTEL Cyber Security and Privacy (Elite, 2026), NPTEL Intro to Machine Learning (Elite, 2026), Infosys Database and SQL, Infosys DSA.
Contact: omkarsingh52719@gmail.com. Looking for Software Engineer roles.`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const question = String(req.body?.question || "").slice(0, 300).trim();
  if (!question || !process.env.ANTHROPIC_API_KEY) return res.status(400).json({ error: "unavailable" });
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 300,
        system: `You answer questions about Omkar Singh for recruiters. Use ONLY these facts; if something is not covered, say you don't know and suggest emailing him. Keep answers under 80 words.\n\n${FACTS}`,
        messages: [{ role: "user", content: question }],
      }),
    });
    const d = await r.json();
    const answer = d?.content?.map((c) => c.text || "").join("").trim();
    return answer ? res.status(200).json({ answer }) : res.status(502).json({ error: "no answer" });
  } catch {
    return res.status(502).json({ error: "upstream" });
  }
}
