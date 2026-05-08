import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

/* ═══════════════════════════════════════════════════════════════════════════
   ABOUT PAGE — GitBook-style docs for The Maze Quest
   ═══════════════════════════════════════════════════════════════════════════ */

const SECTIONS = [
  { id: "overview",    label: "Overview" },
  { id: "narrative",   label: "The Narrative" },
  { id: "tokenomics",  label: "Tokenomics" },
  { id: "quests",      label: "Quest System" },
  { id: "airdrop",     label: "Airdrop" },
  { id: "ritual",      label: "The Final Ritual" },
  { id: "roadmap",     label: "Roadmap" },
  { id: "community",   label: "Community" },
];

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Share+Tech+Mono&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap');

/* ── RESET ── */
.ab { --bg:#040407; --s1:#08080e; --s2:#0d0d16; --s3:#121220;
  --b1:#181826; --b2:#252538; --b3:#3a3a55;
  --amber:#d4a853; --amber2:#8a6928; --amber3:#4a3a18;
  --t1:#d0cbb0; --t2:#9a957e; --t3:#5a5648; --t4:#3a3830;
  --white:#f0ead8;
  --fd:'Cinzel Decorative',serif; --fm:'Share Tech Mono',monospace; --fb:'EB Garamond',serif;
  display:flex; min-height:100vh; background:var(--bg); color:var(--t1); font-family:var(--fm);
  position:relative; overflow-x:hidden;
}

/* ── NOISE / SCANLINES / VIGNETTE ── */
.ab-noise{position:fixed;inset:0;pointer-events:none;z-index:300;opacity:.2;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.05'/%3E%3C/svg%3E")}
.ab-vig{position:fixed;inset:0;pointer-events:none;z-index:299;
  background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%)}

/* ── SIDEBAR ── */
.ab-side { position:fixed; left:0; top:0; bottom:0; width:260px; z-index:100;
  background:var(--s1); border-right:1px solid var(--b1);
  display:flex; flex-direction:column; padding:0;
  transition: transform .3s ease; }

.ab-side-logo { padding:28px 24px 8px; display:flex; align-items:center; gap:12px; cursor:pointer; }
.ab-side-logo:hover .ab-side-title { color:var(--amber); }
.ab-side-sym { font-size:24px; color:var(--amber); filter:drop-shadow(0 0 8px rgba(212,168,83,.4)); }
.ab-side-title { font-family:var(--fd); font-size:14px; color:var(--t1);
  letter-spacing:.15em; transition:color .2s; }

.ab-side-tag { padding:0 24px 24px; font-size:10px; color:var(--t3);
  letter-spacing:.1em; line-height:1.4; }

.ab-side-divider { width:calc(100% - 48px); height:1px; margin:0 24px 16px;
  background:linear-gradient(to right,transparent,var(--b1),transparent); }

.ab-side-nav { flex:1; overflow-y:auto; padding:0 12px; }
.ab-side-nav::-webkit-scrollbar { width:3px; }
.ab-side-nav::-webkit-scrollbar-thumb { background:var(--b2); border-radius:3px; }

.ab-nav-item { display:block; width:100%; text-align:left; padding:10px 16px;
  font-family:var(--fm); font-size:12px; letter-spacing:.08em; color:var(--t2);
  background:transparent; border:none; cursor:pointer; border-radius:6px;
  transition:all .2s; margin-bottom:2px; text-decoration:none; }
.ab-nav-item:hover { color:var(--t1); background:rgba(212,168,83,.04); }
.ab-nav-item.active { color:var(--amber); background:rgba(212,168,83,.08);
  border-left:2px solid var(--amber); }

.ab-side-footer { padding:16px 24px; border-top:1px solid var(--b1); }
.ab-side-back { display:flex; align-items:center; gap:8px; font-family:var(--fm);
  font-size:11px; letter-spacing:.1em; color:var(--t3); text-decoration:none;
  background:none; border:none; cursor:pointer; transition:color .2s; padding:0; }
.ab-side-back:hover { color:var(--amber); }

/* ── MOBILE HAMBURGER ── */
.ab-hamburger { display:none; position:fixed; top:16px; left:16px; z-index:200;
  width:40px; height:40px; border:1px solid var(--b1); background:var(--s1);
  border-radius:6px; cursor:pointer; align-items:center; justify-content:center;
  color:var(--t2); font-size:18px; transition:all .2s; }
.ab-hamburger:hover { border-color:var(--amber2); color:var(--amber); }

.ab-overlay { display:none; position:fixed; inset:0; z-index:90;
  background:rgba(0,0,0,.6); }

/* ── MAIN CONTENT ── */
.ab-main { flex:1; margin-left:260px; min-height:100vh; position:relative; z-index:10; }

.ab-header { padding:48px 48px 32px; border-bottom:1px solid var(--b1);
  background:linear-gradient(180deg,rgba(212,168,83,.03) 0%,transparent 100%); }
.ab-header-title { font-family:var(--fd); font-size:clamp(22px,4vw,32px); color:var(--amber);
  letter-spacing:.15em; margin-bottom:8px; }
.ab-header-desc { font-family:var(--fb); font-style:italic; font-size:15px;
  color:var(--t2); letter-spacing:.08em; }

.ab-body { padding:40px 48px 80px; max-width:820px; }

/* ── SECTIONS ── */
.ab-section { margin-bottom:56px; scroll-margin-top:32px; }
.ab-section-title { font-family:var(--fd); font-size:18px; color:var(--amber);
  letter-spacing:.12em; margin-bottom:24px; padding-bottom:12px;
  border-bottom:1px solid rgba(212,168,83,.12); }

.ab-p { font-family:var(--fb); font-size:16px; color:var(--t1); line-height:1.75;
  margin-bottom:16px; letter-spacing:.02em; }
.ab-p strong { color:var(--amber); font-weight:500; }

/* ── INFO CARDS ── */
.ab-cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr));
  gap:16px; margin:24px 0; }
.ab-card { padding:20px; background:var(--s1); border:1px solid var(--b1);
  border-radius:8px; transition:all .3s; }
.ab-card:hover { border-color:var(--amber3); background:var(--s2);
  box-shadow:0 0 20px rgba(212,168,83,.04); }
.ab-card-val { font-family:var(--fd); font-size:22px; color:var(--amber);
  margin-bottom:6px; }
.ab-card-label { font-size:11px; color:var(--t2); letter-spacing:.1em;
  text-transform:uppercase; margin-bottom:8px; }
.ab-card-desc { font-family:var(--fb); font-size:13px; color:var(--t3); line-height:1.5; }

/* ── LISTS ── */
.ab-list { list-style:none; padding:0; margin:20px 0; }
.ab-list li { position:relative; padding:8px 0 8px 20px; font-family:var(--fb);
  font-size:15px; color:var(--t1); line-height:1.6; }
.ab-list li::before { content:"◈"; position:absolute; left:0; color:var(--amber2);
  font-size:10px; top:12px; }

/* ── ROADMAP ── */
.ab-road { position:relative; padding-left:28px; margin:24px 0; }
.ab-road::before { content:''; position:absolute; left:7px; top:0; bottom:0;
  width:1px; background:linear-gradient(to bottom,var(--amber3),var(--b1),var(--b1)); }

.ab-road-item { position:relative; margin-bottom:32px; }
.ab-road-dot { position:absolute; left:-24px; top:4px; width:13px; height:13px;
  border-radius:50%; border:2px solid var(--amber3); background:var(--bg); }
.ab-road-dot.done { background:var(--amber); border-color:var(--amber);
  box-shadow:0 0 12px rgba(212,168,83,.3); }
.ab-road-dot.active { border-color:var(--amber); animation:roadPulse 2s ease-in-out infinite; }
@keyframes roadPulse {
  0%,100% { box-shadow:0 0 4px rgba(212,168,83,.2); }
  50% { box-shadow:0 0 16px rgba(212,168,83,.5); }
}

.ab-road-phase { font-family:var(--fm); font-size:10px; color:var(--t3);
  text-transform:uppercase; letter-spacing:.15em; margin-bottom:4px; }
.ab-road-title { font-family:var(--fd); font-size:15px; color:var(--t1);
  margin-bottom:8px; letter-spacing:.06em; }
.ab-road-desc { font-family:var(--fb); font-size:14px; color:var(--t2); line-height:1.6; }
.ab-road-tags { display:flex; flex-wrap:wrap; gap:6px; margin-top:10px; }
.ab-road-tag { font-size:10px; padding:3px 10px; border:1px solid var(--b1);
  border-radius:20px; color:var(--t3); letter-spacing:.08em; }
.ab-road-tag.done { border-color:var(--amber3); color:var(--amber2); }

/* ── COMMUNITY LINKS ── */
.ab-links { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr));
  gap:12px; margin:20px 0; }
.ab-link { display:flex; align-items:center; gap:12px; padding:16px 20px;
  background:var(--s1); border:1px solid var(--b1); border-radius:8px;
  text-decoration:none; color:var(--t1); transition:all .3s; }
.ab-link:hover { border-color:var(--amber3); color:var(--amber);
  transform:translateY(-2px); box-shadow:0 4px 16px rgba(0,0,0,.3); }
.ab-link-icon { font-size:20px; width:32px; text-align:center; }
.ab-link-text { font-size:12px; letter-spacing:.08em; }

/* ── QUOTE / CALLOUT ── */
.ab-callout { padding:20px 24px; margin:24px 0; border-left:2px solid var(--amber3);
  background:rgba(212,168,83,.03); border-radius:0 8px 8px 0; }
.ab-callout p { font-family:var(--fb); font-style:italic; font-size:15px;
  color:var(--t2); line-height:1.7; margin:0; }

/* ── MOBILE ── */
@media (max-width:768px) {
  .ab-side { transform:translateX(-100%); width:280px; }
  .ab-side.open { transform:translateX(0); }
  .ab-hamburger { display:flex; }
  .ab-overlay.open { display:block; }
  .ab-main { margin-left:0; }
  .ab-header { padding:48px 24px 24px; }
  .ab-body { padding:24px 24px 60px; }
  .ab-cards { grid-template-columns:1fr; }
}

/* ── FADE IN ── */
.ab-fadeIn { animation:abFadeIn 0.6s ease-out; }
@keyframes abFadeIn {
  0% { opacity:0; transform:translateY(16px); }
  100% { opacity:1; transform:translateY(0); }
}
`;

export default function AboutPage() {
  const navigate = useNavigate();
  const [active, setActive] = useState("overview");
  const [sideOpen, setSideOpen] = useState(false);

  /* ── scroll spy ── */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
    setSideOpen(false);
  };

  return (
    <>
      <style>{STYLE}</style>
      <div className="ab">
        {/* Atmosphere */}
        <div className="ab-noise" />
        <div className="ab-vig" />

        {/* Mobile hamburger */}
        <button className="ab-hamburger" onClick={() => setSideOpen(!sideOpen)}>☰</button>
        <div className={`ab-overlay${sideOpen ? " open" : ""}`} onClick={() => setSideOpen(false)} />

        {/* ── SIDEBAR ── */}
        <aside className={`ab-side${sideOpen ? " open" : ""}`}>
          <div className="ab-side-logo" onClick={() => navigate("/")}>
            <span className="ab-side-sym">◈</span>
            <span className="ab-side-title">THE MAZE</span>
          </div>
          <div className="ab-side-tag">Documentation</div>
          <div className="ab-side-divider" />

          <nav className="ab-side-nav">
            {SECTIONS.map(({ id, label }) => (
              <button
                key={id}
                className={`ab-nav-item${active === id ? " active" : ""}`}
                onClick={() => scrollTo(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="ab-side-footer">
            <button className="ab-side-back" onClick={() => navigate("/")}>
              ← Back to Home
            </button>
          </div>
        </aside>

        {/* ── MAIN ── */}
        <main className="ab-main">
          <div className="ab-header ab-fadeIn">
            <h1 className="ab-header-title">The Maze Quest</h1>
            <p className="ab-header-desc">Every path leads somewhere. Not every path leads out.</p>
          </div>

          <div className="ab-body">

            {/* ── OVERVIEW ── */}
            <section id="overview" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">Overview</h2>
              <p className="ab-p">
                <strong>The Maze Quest</strong> is a project designed as a one-time cultural event
                powered by mystery quests, locked supply, and a final burn ritual. It merges storytelling,
                community-driven challenges, and transparent on-chain actions into a single, unforgettable experience.
              </p>
              <p className="ab-p">
                In a market dominated by low-trust launches and extractive behavior, The Maze is built to be
                different — a light in the darkness. Instead of promising fake utility, the product is a
                story, a game, and a ritual that the community experiences together.
              </p>
              <p className="ab-p">
                Participants navigate through puzzles, riddles, and social quests — each one bringing them
                closer to the heart of The Maze. Those who persevere earn XP, rise on the leaderboard,
                and unlock their share of the airdrop.
              </p>
              <div className="ab-callout">
                <p>The treasure isn't a promise. It's a ritual you survive together.</p>
              </div>
            </section>

            {/* ── NARRATIVE ── */}
            <section id="narrative" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">The Narrative</h2>
              <p className="ab-p">
                The lore of The Maze is told through <strong>Fragments</strong> — episodic tales published on Paragraph.
                Each Fragment reveals a piece of the world, its characters and the mysteries that lie within the walls.
              </p>
              <ul className="ab-list">
                <li>Fragment I — Echoes From The Past</li>
                <li>Fragment II — An Eye for an Eye</li>
                <li>Fragment III — Dance of Shadows</li>
                <li>Fragment IV — Between Two Worlds</li>
              </ul>
              <p className="ab-p">
                New Fragments are released as the community progresses through quests, tying gameplay to narrative discovery.
              </p>
            </section>

            {/* ── TOKENOMICS ── */}
            <section id="tokenomics" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">Tokenomics</h2>
              <p className="ab-p">
                $MAZE is designed with radical transparency. <strong>50% of the total supply</strong> is locked
                from day one — reserved exclusively for the burn ritual and community airdrop. No hidden allocations,
                no team dumps. The supply stays locked until the event concludes.
              </p>
              <div className="ab-cards">
                <div className="ab-card">
                  <div className="ab-card-val">1B</div>
                  <div className="ab-card-label">Total Supply</div>
                  <div className="ab-card-desc">One billion tokens minted at genesis on Solana.</div>
                </div>
                <div className="ab-card">
                  <div className="ab-card-val">50%</div>
                  <div className="ab-card-label">Locked Supply</div>
                  <div className="ab-card-desc">500M tokens locked on Streamflow until the event ends. Reserved for burn + airdrop.</div>
                </div>
                <div className="ab-card">
                  <div className="ab-card-val">40%</div>
                  <div className="ab-card-label">Burn Ritual</div>
                  <div className="ab-card-desc">400M tokens locked until the first player solves the final puzzle quest — then permanently burned.</div>
                </div>
                <div className="ab-card">
                  <div className="ab-card-val">10%</div>
                  <div className="ab-card-label">Community Airdrop</div>
                  <div className="ab-card-desc">100M tokens locked and distributed to quest participants at the end of the event.</div>
                </div>
                <div className="ab-card">
                  <div className="ab-card-val">50%</div>
                  <div className="ab-card-label">Circulating</div>
                  <div className="ab-card-desc">Available from launch for DEX liquidity, trading, and ecosystem growth.</div>
                </div>
              </div>
            </section>

            {/* ── QUEST SYSTEM ── */}
            <section id="quests" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">Quest System</h2>
              <p className="ab-p">
                Quests are the core mechanic of The Maze. Powered by <strong>Zealy</strong>, each quest
                awards XP that determines your leaderboard rank and airdrop tier. There are two types:
              </p>
              <p className="ab-p">
                <strong>Main Quests</strong> — The real Maze. Built like escape rooms and puzzle chains
                inspired by Cicada 3301. Riddles, hidden clues across Discord and the community, each one
                unlocking the next step. The final main quest is the endgame trigger that sets off the burn ritual.
              </p>
              <p className="ab-p">
                <strong>Side Quests</strong> — Designed to grow the community and generate attention. Social tasks,
                creative challenges, and intentionally fun prompts that match the brand's mysterious vibe.
              </p>
              <ul className="ab-list">
                <li><strong>Puzzle Quests</strong> — Riddle chains, hidden words, escape-room progression</li>
                <li><strong>Social Quests</strong> — Community tasks that spread The Maze across crypto</li>
                <li><strong>Daily Quests</strong> — Recurring challenges to keep explorers active</li>
                <li><strong>Secret Quests</strong> — Hidden challenges for the most dedicated seekers</li>
              </ul>
              <p className="ab-p">
                Connect your Solana wallet on the quest board to track your XP, see your estimated airdrop
                and compete on the leaderboard.
              </p>
            </section>

            {/* ── AIRDROP ── */}
            <section id="airdrop" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">Airdrop</h2>
              <p className="ab-p">
                <strong>10% of the total supply</strong> (100M $MAZE) is locked and reserved for the community airdrop.
                It's split into two tiers, both distributed at the end of the event when the first player
                solves the final quest.
              </p>
              <div className="ab-cards">
                <div className="ab-card">
                  <div className="ab-card-val">5%</div>
                  <div className="ab-card-label">Tier 1 — All Participants</div>
                  <div className="ab-card-desc">
                    50M tokens airdropped to everyone who participated in quests, distributed based on XP points.
                  </div>
                </div>
                <div className="ab-card">
                  <div className="ab-card-val">5%</div>
                  <div className="ab-card-label">Tier 2 — Top 100</div>
                  <div className="ab-card-desc">
                    50M tokens airdropped to those who finish in the top 100 of the quest board leaderboard.
                  </div>
                </div>
              </div>
              <div className="ab-callout">
                <p>Both airdrop tiers are locked until the event concludes. Everyone who participates earns
                  from Tier 1. Reaching the top 100 unlocks an additional share from Tier 2.</p>
              </div>
            </section>

            {/* ── THE FINAL RITUAL ── */}
            <section id="ritual" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">The Final Ritual</h2>
              <p className="ab-p">
                The Maze has an endgame. The first player to solve the final main quest triggers
                the <strong>Maze Completion</strong> — a one-time event that sets off the burn ritual
                and concludes the quest journey.
              </p>
              <p className="ab-p">
                At completion:
              </p>
              <ul className="ab-list">
                <li><strong>40% burn executed</strong> — 400M tokens permanently removed from supply</li>
                <li><strong>Community airdrop distributed</strong> — both Tier 1 and Tier 2 unlocked</li>
                <li><strong>Maze Master #1 NFT</strong> — the winner receives a unique NFT as historical proof they triggered the ritual</li>
                <li><strong>Event archived</strong> — recorded and pinned forever as a one-time crypto cultural moment</li>
              </ul>
              <div className="ab-callout">
                <p>The Maze Master becomes the chosen one who triggers the final burn. Their name is etched into the story forever.</p>
              </div>
            </section>

            {/* ── ROADMAP ── */}
            <section id="roadmap" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">Roadmap</h2>
              <div className="ab-road">

                <div className="ab-road-item">
                  <div className="ab-road-dot done" />
                  <div className="ab-road-phase">Phase 0 — We're Back</div>
                  <div className="ab-road-title">The Doors Open</div>
                  <div className="ab-road-desc">
                    Relaunch the narrative. Lore creation, community building, Discord revival (~4K members),
                    cinematic teasers, Fragments published on Paragraph, social channels established.
                  </div>
                  <div className="ab-road-tags">
                    <span className="ab-road-tag done">Lore</span>
                    <span className="ab-road-tag done">Discord</span>
                    <span className="ab-road-tag done">Teasers</span>
                    <span className="ab-road-tag done">Fragments</span>
                  </div>
                </div>

                <div className="ab-road-item">
                  <div className="ab-road-dot active" />
                  <div className="ab-road-phase">Phase I — The Beginning</div>
                  <div className="ab-road-title">Into The Maze</div>
                  <div className="ab-road-desc">
                    Token launch on Pump.fun, Zealy quest board live, wallet integration,
                    leaderboard tracking, 50% supply locked on Streamflow for burn + airdrop.
                  </div>
                  <div className="ab-road-tags">
                    <span className="ab-road-tag done">Token Launch</span>
                    <span className="ab-road-tag done">Zealy Quests</span>
                    <span className="ab-road-tag done">Wallet Connect</span>
                    <span className="ab-road-tag done">Leaderboard</span>
                    <span className="ab-road-tag done">Website</span>
                    <span className="ab-road-tag">Supply Lock</span>
                  </div>
                </div>

                <div className="ab-road-item">
                  <div className="ab-road-dot" />
                  <div className="ab-road-phase">Phase II — The Final Ritual</div>
                  <div className="ab-road-title">Maze Completion</div>
                  <div className="ab-road-desc">
                    The first player solves the final puzzle quest, triggering the 40% burn ritual.
                    Community airdrop distributed (Tier 1 + Tier 2). Maze Master #1 NFT awarded.
                    The event is archived as a permanent cultural moment in crypto.
                  </div>
                  <div className="ab-road-tags">
                    <span className="ab-road-tag">40% Burn</span>
                    <span className="ab-road-tag">Airdrop</span>
                    <span className="ab-road-tag">Maze Master NFT</span>
                    <span className="ab-road-tag">Event Archive</span>
                  </div>
                </div>

                <div className="ab-road-item">
                  <div className="ab-road-dot" />
                  <div className="ab-road-phase">Phase III — Platform MVP</div>
                  <div className="ab-road-title">Building The Maze Platform</div>
                  <div className="ab-road-desc">
                    After proving traction with the first event, build a dedicated quest platform
                    with puzzle progression, wallet connect, points and leaderboard, unlockable paths,
                    and reward distribution rails. The Maze becomes its own engine — no longer dependent on Zealy.
                  </div>
                  <div className="ab-road-tags">
                    <span className="ab-road-tag">Own Platform</span>
                    <span className="ab-road-tag">Puzzle Engine</span>
                    <span className="ab-road-tag">Reward Rails</span>
                    <span className="ab-road-tag">Leaderboard v2</span>
                  </div>
                </div>

                <div className="ab-road-item">
                  <div className="ab-road-dot" />
                  <div className="ab-road-phase">Phase IV — Scale</div>
                  <div className="ab-road-title">The Maze As A Service</div>
                  <div className="ab-road-desc">
                    Quarterly flagship Maze events with high production value — scarce by design.
                    Monthly B2B partner events for Web3 projects (custom puzzle campaigns, on-chain actions,
                    partner reward pools). The token evolves into a passport for the ecosystem.
                  </div>
                  <div className="ab-road-tags">
                    <span className="ab-road-tag">Quarterly Events</span>
                    <span className="ab-road-tag">B2B Partners</span>
                    <span className="ab-road-tag">Revenue Model</span>
                    <span className="ab-road-tag">$MAZE Utility</span>
                  </div>
                </div>

              </div>
            </section>

            {/* ── COMMUNITY ── */}
            <section id="community" className="ab-section ab-fadeIn">
              <h2 className="ab-section-title">Community</h2>
              <p className="ab-p">
                The Maze is built by its explorers. Join the community, follow the story and start your quest.
              </p>
              <div className="ab-links">
                <a className="ab-link" href="https://x.com/themazequest" target="_blank" rel="noopener noreferrer">
                  <span className="ab-link-icon">𝕏</span>
                  <span className="ab-link-text">Twitter / X</span>
                </a>
                <a className="ab-link" href="https://discord.gg/Ag546v4Ja7" target="_blank" rel="noopener noreferrer">
                  <span className="ab-link-icon">⬡</span>
                  <span className="ab-link-text">Discord</span>
                </a>
                <a className="ab-link" href="https://paragraph.com/@the-maze" target="_blank" rel="noopener noreferrer">
                  <span className="ab-link-icon">◉</span>
                  <span className="ab-link-text">Paragraph (Lore)</span>
                </a>
                <a className="ab-link" href="https://zealy.io/cw/themazequest/questboard" target="_blank" rel="noopener noreferrer">
                  <span className="ab-link-icon">✦</span>
                  <span className="ab-link-text">Zealy Quest Board</span>
                </a>
              </div>
            </section>

          </div>
        </main>
      </div>
    </>
  );
}
