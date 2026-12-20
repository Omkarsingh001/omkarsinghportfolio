import { useEffect, useRef, useState } from "react";
import CONFIG from "./config.js";

const hasLeetCode = CONFIG.leetcode && !CONFIG.leetcode.startsWith("YOUR_");
const questionPrompts = ["What has he built?", "Tech stack?", "Education", "Is he available?"];
const fallbackAnswers = [
  [
    /project|built|work/,
    "Omkar built HireForge AI (Gemini-powered interview prep, JWT auth, PDF export) and CineBook (Spring Boot, MySQL, Docker, Razorpay).",
  ],
  [
    /skill|tech|stack|java|spring|backend|sql/,
    "Core stack: Java, Spring Boot, REST APIs, JPA/Hibernate, MySQL, React, Docker and Git.",
  ],
  [
    /educat|college|univers|cgpa|degree/,
    "B.E. in Computer Science at Chandigarh University (2024–present), CGPA 7.73, 40% merit scholarship.",
  ],
  [
    /hire|job|role|avail|contact|email/,
    `Open to Software Engineer roles. Email: ${CONFIG.email}`,
  ],
];

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

function ArrowIcon({ down = false }) {
  return down ? (
    <svg className="arrow-icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8 3v10m-5-5 5 5 5-5" />
    </svg>
  ) : (
    <svg className="arrow-icon" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 12 4M5 4h7v7" />
    </svg>
  );
}

function Navigation({ dark, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="site-nav" aria-label="Main navigation">
      <a className="brand" href="#home" onClick={closeMenu} aria-label="Omkar home">
        <span className="brand-mark">O</span>
        <span>omkar<span className="brand-period">.</span></span>
      </a>
      <button
        className="menu-toggle"
        type="button"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
      <div className={`nav-links${menuOpen ? " is-open" : ""}`}>
        <a href="#work" onClick={closeMenu}>Work</a>
        <a href="#activity" onClick={closeMenu}>Activity</a>
        <a href="#skills" onClick={closeMenu}>Skills</a>
        <a href="#assistant" onClick={closeMenu}>Ask AI</a>
        <a className="nav-contact" href="#contact" onClick={closeMenu}>Contact <ArrowIcon /></a>
        <button
          className="theme-toggle"
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${dark ? "light" : "dark"} theme`}
          aria-pressed={dark}
        >
          <span aria-hidden="true">{dark ? "☼" : "☾"}</span>
        </button>
      </div>
    </nav>
  );
}

function Hero() {
  const socialLinks = [
    { label: "GitHub", url: `https://github.com/${CONFIG.github}`, external: true },
    ...(hasLeetCode ? [{ label: "LeetCode", url: `https://leetcode.com/u/${CONFIG.leetcode}`, external: true }] : []),
    { label: "LinkedIn", url: CONFIG.linkedin, external: true },
    { label: "Email", url: `mailto:${CONFIG.email}`, external: false },
  ];

  return (
    <>
      <div className="quote-banner">
        <div className="mountain-range mountain-range-back" aria-hidden="true" />
        <div className="mountain-range mountain-range-front" aria-hidden="true" />
        <p className="hero-quote">“{CONFIG.quote}”</p>
      </div>
      <header className="hero wrap" id="home">
        <div className="profile-portrait">
          <img src="/profile.png" alt={`Portrait of ${CONFIG.name}`} fetchPriority="high" />
        </div>
        <div className="hero-copy">
          <div className="availability"><span className="availability-dot" /> Open to Software Engineer roles</div>
          <p className="hero-kicker">FULL-STACK ENGINEER <span>·</span> JAVA &amp; SPRING BOOT</p>
          <h1>{CONFIG.name}</h1>
          <p className="hero-role">{CONFIG.role.join(" • ")}</p>
          <p className="hero-bio">{CONFIG.bio}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#work">View Projects <ArrowIcon down /></a>
            <a className="button button-quiet" href={`mailto:${CONFIG.email}`}>Contact Me <ArrowIcon /></a>
          </div>
          <div className="social-links" aria-label="Social profiles">
            {socialLinks.map(({ label, url, external }) => (
              <a href={url} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined} key={label}>
                {label} <ArrowIcon />
              </a>
            ))}
          </div>
        </div>
      </header>
    </>
  );
}

function ProjectCard({ project, metadata }) {
  const repoUrl = metadata?.html_url || `https://github.com/${CONFIG.github}/${project.repo}`;
  const date = metadata?.pushed_at
    ? new Date(metadata.pushed_at).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : null;

  return (
    <article className="project-card surface">
      <div className="project-card-top">
        <span className="project-number">{String(project.year).slice(-2)} / FEATURED</span>
        {metadata?.stargazers_count > 0 && <span className="project-stars">★ {metadata.stargazers_count}</span>}
      </div>
      <div className="project-icon" aria-hidden="true">{project.title === "HireForge AI" ? "✳" : "◈"}</div>
      <h3><a className="project-title-link" href={repoUrl} target="_blank" rel="noreferrer">{project.title}</a></h3>
      <p className="project-description">{project.desc}</p>
      <div className="tag-list">{project.stack.map((item) => <span className="tag" key={item}>{item}</span>)}</div>
      <div className="project-links">
        <a href={repoUrl} target="_blank" rel="noreferrer">View source <ArrowIcon /></a>
        {project.live && <a href={project.live} target="_blank" rel="noreferrer">Live demo <ArrowIcon /></a>}
        {date && <span className="updated-date">Updated {date}</span>}
      </div>
    </article>
  );
}

function LeetCodeCard({ data, status }) {
  if (!hasLeetCode) {
    return <p className="empty-state">Add your LeetCode username in <code>src/config.js</code> to show live stats.</p>;
  }
  if (status === "loading") return <p className="empty-state">Loading LeetCode stats…</p>;
  if (status === "error") return <p className="empty-state">LeetCode stats are unavailable right now.</p>;

  const rows = [
    ["Easy", data.easy, data.totalEasy],
    ["Medium", data.medium, data.totalMedium],
    ["Hard", data.hard, data.totalHard],
  ];

  return (
    <>
      <div className="stat-grid stat-grid-four">
        <Stat value={data.solved ?? 0} label="Solved" />
        <Stat value={data.ranking ? Number(data.ranking).toLocaleString("en-IN") : "—"} label="Global rank" />
        <Stat value={data.contests ?? 0} label="Contests" />
        <Stat value={data.rating ? Math.round(data.rating) : "—"} label="Rating" />
      </div>
      <div className="difficulty-list">
        {rows.map(([name, value, total]) => {
          const percentage = total ? Math.min(100, (value / total) * 100) : 0;
          return (
            <div className="difficulty-row" key={name}>
              <div><span>{name}</span><span>{value ?? 0}<span className="muted"> / {total ?? 0}</span></span></div>
              <div className="meter"><span style={{ width: `${percentage}%` }} /></div>
            </div>
          );
        })}
      </div>
      {data.recent?.length > 0 && (
        <p className="recent-list">Recently solved: {data.recent.map((item, index) => (
          <a key={`${item.slug}-${index}`} href={`https://leetcode.com/problems/${encodeURIComponent(item.slug)}`} target="_blank" rel="noreferrer">{item.title}</a>
        ))}</p>
      )}
      <a className="text-link" href={`https://leetcode.com/u/${CONFIG.leetcode}`} target="_blank" rel="noreferrer">Open LeetCode profile <ArrowIcon /></a>
    </>
  );
}

function Stat({ value, label }) {
  return <div className="stat-item"><strong>{value}</strong><span>{label}</span></div>;
}

function ContributionCard({ data, status }) {
  if (status === "loading") return <p className="empty-state">Loading GitHub contributions…</p>;
  if (status === "error") return <p className="empty-state">Contribution data is unavailable right now.</p>;

  const offset = data.days.length ? new Date(`${data.days[0].date}T00:00:00Z`).getUTCDay() : 0;
  return (
    <>
      <div className="stat-grid">
        <Stat value={data.total ?? 0} label="Past year" />
        <Stat value={data.best ?? 0} label="Best day" />
        <Stat value={data.streak ?? 0} label="Day streak" />
      </div>
      <div className="heatmap-scroll">
        <div className="heatmap" role="img" aria-label={`GitHub contribution activity for ${CONFIG.github}`}>
          {Array.from({ length: offset }, (_, index) => <span className="heat-cell heat-empty" key={`empty-${index}`} />)}
          {data.days.map((day) => (
            <span className="heat-cell" data-level={day.level} title={`${day.count} contributions on ${day.date}`} key={day.date} />
          ))}
        </div>
      </div>
      <a className="text-link" href={`https://github.com/${CONFIG.github}`} target="_blank" rel="noreferrer">Open GitHub profile <ArrowIcon /></a>
    </>
  );
}

function SkillGroups() {
  return Object.entries(CONFIG.skills).map(([group, skills]) => (
    <div className="skill-group" key={group}>
      <h3>{group}</h3>
      <div className="skill-list">
        {skills.map(([name, icon]) => (
          <div className="skill-chip" key={name}>
            <span className="skill-icon">
              <img
                src={`https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${icon}/${icon}-original.svg`}
                alt=""
                loading="lazy"
                onError={(event) => { event.currentTarget.hidden = true; }}
              />
            </span>
            {name}
          </div>
        ))}
      </div>
    </div>
  ));
}

function Assistant() {
  const [messages, setMessages] = useState([
    { id: 0, role: "assistant", text: "Hi! I can help you get to know my work. What would you like to know?" },
  ]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState(false);
  const messageList = useRef(null);

  useEffect(() => {
    if (messageList.current) messageList.current.scrollTop = messageList.current.scrollHeight;
  }, [messages, pending]);

  async function ask(rawQuestion) {
    const text = rawQuestion.trim().slice(0, 300);
    if (!text || pending) return;
    setQuestion("");
    setPending(true);
    setMessages((current) => [...current, { id: Date.now(), role: "user", text }]);

    let answer;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (response.ok) answer = (await response.json()).answer;
    } catch {
      answer = null;
    }

    if (!answer) {
      const match = fallbackAnswers.find(([pattern]) => pattern.test(text.toLowerCase()));
      answer = match?.[1] || "I can answer questions about projects, skills, education or availability.";
    }
    setMessages((current) => [...current, { id: Date.now() + 1, role: "assistant", text: answer }]);
    setPending(false);
  }

  return (
    <div className="assistant-panel surface">
      <div className="assistant-topline">
        <div className="assistant-avatar" aria-hidden="true">✳</div>
        <div><strong>Omkar&apos;s portfolio assistant</strong><span>Ask about projects, skills, or experience</span></div>
        <span className="assistant-badge"><i /> AI ASSISTANT</span>
      </div>
      <div className="conversation" aria-live="polite" aria-busy={pending} ref={messageList}>
        {messages.map((message) => (
          <div className={`message message-${message.role}`} key={message.id}>
            <span className="message-label">{message.role === "user" ? "YOU" : "ASSISTANT"}</span>
            <p>{message.text}</p>
          </div>
        ))}
        {pending && <p className="thinking"><span /> Thinking…</p>}
      </div>
      <div className="prompt-list" aria-label="Suggested questions">
        {questionPrompts.map((prompt) => (
          <button type="button" className="prompt-chip" key={prompt} onClick={() => ask(prompt)} disabled={pending}>{prompt}</button>
        ))}
      </div>
      <form className="assistant-form" onSubmit={(event) => { event.preventDefault(); ask(question); }}>
        <label className="visually-hidden" htmlFor="assistant-question">Ask a question</label>
        <input
          id="assistant-question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask me anything about my work…"
          maxLength={300}
          disabled={pending}
        />
        <button className="send-button" type="submit" disabled={pending || !question.trim()} aria-label="Send question">
          {pending ? "…" : "Send"} <ArrowIcon />
        </button>
      </form>
      <p className="assistant-note">Answers are based on the information in this portfolio.</p>
    </div>
  );
}

function ContactForm() {
  const [status, setStatus] = useState({ kind: "idle", text: "", href: "" });

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setStatus({ kind: "pending", text: "Sending your message…" });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error("Contact service unavailable");
      setStatus({ kind: "success", text: "Message sent. Thanks for reaching out!" });
      form.reset();
    } catch {
      const body = `From: ${values.name} <${values.email}>\n\n${values.message}`;
      const href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(values.subject || "Hello")}&body=${encodeURIComponent(body)}`;
      setStatus({ kind: "error", text: "Could not send right now.", href });
    }
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="form-row">
        <label>Your name<input name="name" placeholder="Jane Smith" required maxLength={80} autoComplete="name" /></label>
        <label>Email address<input name="email" type="email" placeholder="jane@example.com" required maxLength={120} autoComplete="email" /></label>
      </div>
      <label>Subject<input name="subject" placeholder="What would you like to discuss?" required maxLength={120} /></label>
      <label>Message<textarea name="message" rows={5} placeholder="Tell me a little about it…" required maxLength={2000} /></label>
      <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="contact-submit">
        <button className="button button-primary" type="submit" disabled={status.kind === "pending"}>
          {status.kind === "pending" ? "Sending…" : "Send message"} <ArrowIcon />
        </button>
        <span className={`form-status status-${status.kind}`} role="status">{status.text}{status.href && <> <a href={status.href}>Email directly</a></>}</span>
      </div>
    </form>
  );
}

export default function App() {
  const [dark, setDark] = useState(() => window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [repositories, setRepositories] = useState([]);
  const [repositoryStatus, setRepositoryStatus] = useState("loading");
  const [leetcode, setLeetcode] = useState(null);
  const [leetcodeStatus, setLeetcodeStatus] = useState(hasLeetCode ? "loading" : "empty");
  const [contributions, setContributions] = useState(null);
  const [contributionStatus, setContributionStatus] = useState("loading");
  const [time, setTime] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  useEffect(() => {
    document.title = `${CONFIG.name} | ${CONFIG.role.slice(0, 2).join(" · ")}`;
    const updateTime = () => setTime(new Date().toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      day: "numeric",
      month: "long",
      year: "numeric",
    }));
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    document.querySelectorAll(".reveal").forEach((section) => {
      section.classList.add("reveal-ready");
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRepositories() {
      try {
        let nextPage = `https://api.github.com/users/${CONFIG.github}/repos?type=owner&sort=pushed&per_page=100`;
        const allRepositories = [];
        while (nextPage) {
          const response = await fetch(nextPage, {
            signal: controller.signal,
            headers: { Accept: "application/vnd.github+json" },
          });
          if (!response.ok) throw new Error("GitHub repository request failed");
          allRepositories.push(...await response.json());
          const nextLink = response.headers.get("Link")?.split(",").find((link) => link.includes('rel="next"'));
          nextPage = nextLink?.match(/<([^>]+)>/)?.[1] || null;
        }
        setRepositories(allRepositories.filter((repo) => !repo.fork));
        setRepositoryStatus("ready");
      } catch {
        if (!controller.signal.aborted) setRepositoryStatus("error");
      }
    }
    loadRepositories();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!hasLeetCode) return undefined;
    const controller = new AbortController();
    fetch(`/api/leetcode?user=${encodeURIComponent(CONFIG.leetcode)}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("LeetCode request failed");
        return response.json();
      })
      .then((data) => { setLeetcode(data); setLeetcodeStatus("ready"); })
      .catch(() => { if (!controller.signal.aborted) setLeetcodeStatus("error"); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/github?user=${encodeURIComponent(CONFIG.github)}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("GitHub contributions request failed");
        return response.json();
      })
      .then((data) => { setContributions(data); setContributionStatus("ready"); })
      .catch(() => { if (!controller.signal.aborted) setContributionStatus("error"); });
    return () => controller.abort();
  }, []);

  const featuredRepositories = new Map(repositories.map((repo) => [repo.name.toLowerCase(), repo]));
  const featuredNames = new Set(CONFIG.projects.map((project) => project.repo.toLowerCase()));
  const otherRepositories = repositories.filter((repo) => !featuredNames.has(repo.name.toLowerCase()));
  const socialLinks = [
    ["GitHub", `https://github.com/${CONFIG.github}`],
    ...(hasLeetCode ? [["LeetCode", `https://leetcode.com/u/${CONFIG.leetcode}`]] : []),
    ["LinkedIn", CONFIG.linkedin],
    ["Email", `mailto:${CONFIG.email}`],
  ];

  return (
    <div className="app-shell">
      <Navigation dark={dark} onToggleTheme={() => setDark((value) => !value)} />
      <Hero />

      <main className="wrap">
        <section className="section-block reveal" id="work">
          <SectionHeading eyebrow="01 / selected work" title="Things I&apos;ve built" description="A couple of projects where I turned real problems into thoughtful software." />
          <div className="project-grid">
            {CONFIG.projects.map((project) => (
              <ProjectCard key={project.repo} project={project} metadata={featuredRepositories.get(project.repo.toLowerCase())} />
            ))}
          </div>
          <div className="latest-heading"><div><p className="eyebrow">Auto-synced from GitHub</p><h3>More projects <span className="repo-count">{repositoryStatus === "ready" ? otherRepositories.length : ""}</span></h3></div><a className="text-link" href={`https://github.com/${CONFIG.github}?tab=repositories`} target="_blank" rel="noreferrer">View all on GitHub <ArrowIcon /></a></div>
          {repositoryStatus === "loading" && <p className="empty-state">Loading all public repositories…</p>}
          {repositoryStatus === "error" && <p className="empty-state">GitHub projects are unavailable right now. <a href={`https://github.com/${CONFIG.github}`} target="_blank" rel="noreferrer">Browse GitHub</a></p>}
          {repositoryStatus === "ready" && (
            <div className="repository-grid">
              {otherRepositories.length ? otherRepositories.map((repo) => (
                <a className="repository-card surface" href={repo.html_url} target="_blank" rel="noreferrer" key={repo.id}>
                  <span className="repo-icon" aria-hidden="true">⌘</span>
                  <strong>{repo.name}</strong>
                  <span className="repo-description">{repo.description || "A project in progress."}</span>
                  <span className="repo-meta">{repo.language || "Code"}{repo.stargazers_count ? ` · ★ ${repo.stargazers_count}` : ""}<span><ArrowIcon /></span></span>
                </a>
              )) : <p className="empty-state">More projects coming soon.</p>}
            </div>
          )}
        </section>

        <section className="section-block reveal" id="activity">
          <SectionHeading eyebrow="02 / in the flow" title="The practice behind the projects" description="A little snapshot of the time I put into learning and building." />
          <div className="activity-grid">
            <article className="data-card surface">
              <div className="data-card-heading"><span className="data-icon lc-icon">LC</span><div><h3>LeetCode</h3><span className="data-caption">Problem solving</span></div><span className="live-tag"><i /> LIVE</span></div>
              <LeetCodeCard data={leetcode} status={leetcodeStatus} />
            </article>
            <article className="data-card surface github-card">
              <div className="data-card-heading"><span className="data-icon gh-icon">GH</span><div><h3>GitHub</h3><span className="data-caption">Contribution activity</span></div><span className="live-tag"><i /> LIVE</span></div>
              <ContributionCard data={contributions} status={contributionStatus} />
            </article>
          </div>
        </section>

        <section className="section-block reveal" id="skills">
          <SectionHeading eyebrow="03 / tools of the trade" title="My toolkit" description="Technologies I use to design, build, and ship software." />
          <div className="skills-layout">
            <div className="skills-intro"><span className="skills-symbol" aria-hidden="true">✳</span><p>I enjoy learning the right tool for the job—and understanding the details behind it.</p></div>
            <div className="skills-groups"><SkillGroups /></div>
          </div>
        </section>

        <section className="section-block reveal" id="assistant">
          <SectionHeading eyebrow="04 / curious?" title="Ask my portfolio" description="Want to know more about my projects, technical choices, or background? Start a conversation." />
          <Assistant />
        </section>

        <section className="contact-section reveal" id="contact">
          <div className="contact-copy">
            <p className="eyebrow">05 / say hello</p>
            <h2>Have something<br /><span>in mind?</span></h2>
            <p>I&apos;m open to Software Engineer opportunities and interesting ideas. Drop a note and let&apos;s see where it goes.</p>
            <a className="contact-email" href={`mailto:${CONFIG.email}`}>{CONFIG.email} <ArrowIcon /></a>
          </div>
          <ContactForm />
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-inner">
          <a className="brand footer-brand" href="#home"><span className="brand-mark">O</span><span>omkar<span className="brand-period">.</span></span></a>
          <p>Made with curiosity <span aria-hidden="true">✳</span> · India · <time>{time}</time></p>
          <div className="footer-socials">{socialLinks.map(([label, url]) => <a href={url} target={url.startsWith("mailto:") ? undefined : "_blank"} rel={url.startsWith("mailto:") ? undefined : "noreferrer"} key={label}>{label}</a>)}</div>
          <small>© {new Date().getFullYear()} {CONFIG.name}</small>
        </div>
      </footer>
    </div>
  );
}
