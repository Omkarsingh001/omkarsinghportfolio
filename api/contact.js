// Contact form -> your inbox via Resend (https://resend.com, free tier). Needs RESEND_API_KEY and CONTACT_TO.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const b = req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: bots fill this
  const name = String(b.name || "").slice(0, 80).trim(), email = String(b.email || "").slice(0, 120).trim();
  const subject = String(b.subject || "").slice(0, 120).trim(), message = String(b.message || "").slice(0, 2000).trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !subject || !message) return res.status(400).json({ error: "invalid" });
  if (!process.env.RESEND_API_KEY || !process.env.CONTACT_TO) return res.status(503).json({ error: "not configured" });
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
        to: [process.env.CONTACT_TO], reply_to: email,
        subject: `[Portfolio] ${subject}`, text: `From: ${name} <${email}>\n\n${message}`,
      }),
    });
    return r.ok ? res.status(200).json({ ok: true }) : res.status(502).json({ error: "send failed" });
  } catch {
    return res.status(502).json({ error: "upstream" });
  }
}
