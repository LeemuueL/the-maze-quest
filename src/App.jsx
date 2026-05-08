import React, { useState, useEffect, useRef } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletReadyState } from "@solana/wallet-adapter-base";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const ZEALY_SUB      = import.meta.env.VITE_ZEALY_COMMUNITY_SUBDOMAIN || "themazequest";
const ZEALY_URL      = `https://zealy.io/cw/${ZEALY_SUB}/questboard`;
const TOKEN_CONTRACT = import.meta.env.VITE_TOKEN_CONTRACT || null; // set in .env at launch
const TOTAL_SUPPLY  = 1_000_000_000;
const BURN_SUPPLY   = 400_000_000;   // 40%
const AIRDROP_SUPPLY= 100_000_000;   // 10%
const AIRDROP_BROAD =  50_000_000;   // 5% — all participants

const SOCIAL_LINKS = [
  { icon: "◈", label: "About",       url: "/about", internal: true },
  { icon: "𝕏", label: "Twitter",     url: "https://x.com/themazequest" },
  { icon: "⬡", label: "Discord",     url: "https://discord.gg/Ag546v4Ja7" },
  { icon: "◉", label: "DexScreener", url: "https://dexscreener.com/solana" },
];
const TALES = [
  { ep:"Fragment I",   title:"Echoes From The Past",  url:"https://paragraph.com/@the-maze/echoes-from-the-past" },
  { ep:"Fragment II",  title:"An Eye for an Eye",     url:"https://paragraph.com/@the-maze/an-eye-for-an-eye" },
  { ep:"Fragment III", title:"Dance of Shadows",      url:"https://paragraph.com/@the-maze/dance-of-shadows" },
  { ep:"Fragment IV",  title:"Between Two Worlds",    url:"https://paragraph.com/@the-maze/between-two-worlds" },
];

// ─── STYLES ───────────────────────────────────────────────────────────────────
const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700&family=Share+Tech+Mono&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap');
:root {
  --bg:#040407; --s1:#08080e; --s2:#0d0d16; --s3:#121220;
  --b1:#181826; --b2:#252538; --b3:#3a3a55;
  --amber:#d4a853; --amber2:#8a6928; --amber3:#4a3a18;
  --ag1:rgba(212,168,83,0.14); --ag2:rgba(212,168,83,0.07); --ag3:rgba(212,168,83,0.03);
  --green:#2ecc71; --red:#e74c3c; --blue:#4a9eff;
  --t1:#d0cbb0; --t2:#9a957e; --t3:#5a5648; --t4:#3a3830;
  --white:#f0ead8;
  --fd:'Cinzel Decorative',serif;
  --fm:'Share Tech Mono',monospace;
  --fb:'EB Garamond',serif;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--t1);font-family:var(--fm);min-height:100vh;overflow-x:hidden}
/* ATMOSPHERE */
.atm-noise{position:fixed;inset:0;pointer-events:none;z-index:300;opacity:.3;
  background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.05'/%3E%3C/svg%3E")}
.atm-scan{position:fixed;inset:0;pointer-events:none;z-index:299;
  background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,.02) 2px,rgba(0,0,0,.02) 4px)}
.atm-vig{position:fixed;inset:0;pointer-events:none;z-index:298;
  background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%)}
/* LAYOUT */
.app{max-width:1020px;margin:0 auto;padding:16px 18px 80px;position:relative;z-index:1}
/* ── SOCIAL BAR */
.social-bar{
  display:flex;align-items:center;justify-content:flex-end;gap:4px;
  padding:8px 0 0;margin-bottom:0;
}
.soc-link{
  display:flex;align-items:center;gap:6px;
  padding:6px 12px;border:1px solid var(--b1);background:transparent;
  color:var(--t3);font-family:var(--fm);font-size:13px;letter-spacing:.12em;
  text-decoration:none;transition:all .18s;cursor:pointer;
  text-transform:uppercase;
}
.soc-link:hover{color:var(--amber);border-color:var(--amber2);background:var(--ag2)}
.soc-icon{font-size:15px}
/* ── HEADER */
.hdr{text-align:center;padding:44px 0 28px;position:relative}
.hdr::before{content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);width:1px;height:44px;
  background:linear-gradient(to bottom,transparent,var(--amber))}
.hdr-eye{font-size:28px;margin-bottom:14px;
  filter:drop-shadow(0 0 14px rgba(212,168,83,.7));
  animation:breathe 4s ease-in-out infinite}
@keyframes breathe{0%,100%{filter:drop-shadow(0 0 8px rgba(212,168,83,.4))} 50%{filter:drop-shadow(0 0 28px rgba(212,168,83,.9))}}
.hdr-logo{font-family:var(--fd);font-size:clamp(18px,3.5vw,36px);color:var(--amber);letter-spacing:.18em;
  text-shadow:0 0 40px rgba(212,168,83,.35),0 0 80px rgba(212,168,83,.1);margin-bottom:8px}
.hdr-tag{font-family:var(--fb);font-style:italic;color:var(--t3);font-size:15px;letter-spacing:.22em}
.hdr-ca{margin-top:14px;font-size:12px;letter-spacing:.18em;color:var(--t3);text-transform:uppercase}
.hdr-ca a{color:var(--amber2);text-decoration:none;transition:color .15s}
.hdr-ca a:hover{color:var(--amber)}
/* ── BURN / AIRDROP BARS */
.token-bars{
  display:grid;grid-template-columns:1fr 1fr;gap:10px;
  margin:20px 0;
}
@media(max-width:580px){.token-bars{grid-template-columns:1fr}}
.tbar-card{
  border:1px solid var(--b1);background:var(--s1);
  padding:16px 18px;position:relative;overflow:visible;
}
.tbar-card::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;
  background:linear-gradient(to right,var(--amber2),transparent)}
.tbar-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.tbar-label{font-size:12px;letter-spacing:.22em;text-transform:uppercase;color:var(--t3)}
.tbar-info{position:relative;display:inline-flex}
.info-btn{
  width:16px;height:16px;border-radius:50%;border:1px solid var(--b2);background:var(--s2);
  color:var(--t3);font-size:12px;cursor:pointer;display:flex;align-items:center;justify-content:center;
  transition:all .15s;font-style:italic;font-family:serif;
}
.info-btn:hover{border-color:var(--amber2);color:var(--amber)}
.info-tooltip{
  position:absolute;bottom:calc(100% + 8px);right:0;
  background:var(--s2);border:1px solid var(--amber2);
  padding:12px 14px;font-size:14px;color:var(--t2);line-height:1.7;
  width:240px;z-index:200;pointer-events:none;opacity:0;transition:opacity .15s;
  font-family:var(--fm);letter-spacing:.03em;
}
.tbar-info:hover .info-tooltip{opacity:1}
.tbar-nums{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}
.tbar-pct{font-family:var(--fd);font-size:20px;color:var(--amber)}
.tbar-supply{font-size:13px;color:var(--t3);letter-spacing:.05em}
.bar-track{height:4px;background:var(--b1);border-radius:2px;overflow:hidden}
.bar-fill{height:100%;background:linear-gradient(to right,var(--amber2),var(--amber));
  transition:width .6s ease;border-radius:2px}
.bar-fill.green{background:linear-gradient(to right,#1a6b3e,var(--green))}
/* ── TOP BAR */
.topbar{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:20px}
.topbar-left{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.w-btn{font-family:var(--fm);font-size:13px;letter-spacing:.12em;padding:9px 20px;
  border:1px solid var(--amber2);background:transparent;color:var(--amber);
  cursor:pointer;transition:all .2s;text-transform:uppercase;white-space:nowrap}
.w-btn:hover{background:var(--ag1);border-color:var(--amber);box-shadow:0 0 20px rgba(212,168,83,.12)}
.w-connected{display:flex;align-items:center;gap:9px;padding:7px 14px;
  border:1px solid var(--b1);background:var(--s1);cursor:pointer;transition:all .15s}
.w-connected:hover{border-color:var(--b2)}
.w-dot{width:6px;height:6px;border-radius:50%;background:var(--green);box-shadow:0 0 7px var(--green);animation:pulse 2.5s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}
.w-addr{font-size:13px;color:var(--t2)}
.w-pts{font-size:13px;color:var(--amber);padding-left:8px;border-left:1px solid var(--b1)}
.tw-badge{display:flex;align-items:center;gap:7px;padding:7px 12px;
  border:1px solid var(--b1);background:var(--s1);font-size:13px;color:var(--t3);
  cursor:default;}
.tw-badge.connected{border-color:rgba(29,161,242,.3);color:#1da1f2}
.tw-badge-btn{
  display:flex;align-items:center;gap:7px;padding:7px 12px;
  border:1px solid #1a3a4a;background:rgba(29,161,242,.06);
  font-size:13px;color:#4a9eff;cursor:pointer;transition:all .15s;
  font-family:var(--fm);letter-spacing:.08em;text-transform:uppercase;
}
.tw-badge-btn:hover{background:rgba(29,161,242,.12);border-color:#1da1f2}
/* ── STATS */
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:22px}
@media(max-width:580px){.stats{grid-template-columns:repeat(2,1fr)}}
.stat{border:1px solid var(--b1);background:var(--s1);padding:16px;text-align:center;position:relative;overflow:hidden}
.stat::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;
  background:linear-gradient(to right,transparent,var(--b2),transparent)}
.stat-val{font-family:var(--fd);font-size:22px;color:var(--amber);display:block;margin-bottom:4px}
.stat-lbl{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--t3)}
/* ── NAV */
.nav{display:flex;gap:2px;background:var(--s1);border:1px solid var(--b1);padding:3px;margin-bottom:22px;overflow-x:auto}
.nav-btn{flex:1;min-width:max-content;background:none;border:none;color:var(--t3);
  font-family:var(--fm);font-size:13px;letter-spacing:.13em;
  padding:9px 12px;cursor:pointer;transition:all .2s;text-transform:uppercase;position:relative;white-space:nowrap}
.nav-btn:hover{color:var(--t1)}
.nav-btn.active{color:var(--amber);background:var(--ag3)}
.nav-btn.active::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:var(--amber)}
/* ── SECTION TITLE */
.sec-t{font-family:var(--fd);font-size:12px;letter-spacing:.3em;color:var(--amber2);
  text-transform:uppercase;margin-bottom:14px;display:flex;align-items:center;gap:12px}
.sec-t::after{content:'';flex:1;height:1px;background:var(--b1)}
/* ── QUEST CARDS */
.quests{display:flex;flex-direction:column;gap:9px;margin-bottom:26px}
.qcard{border:1px solid var(--b1);background:var(--s1);padding:18px 20px;
  cursor:pointer;transition:border-color .2s,background .2s;position:relative;overflow:hidden}
.qcard::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--b1);transition:background .2s}
.qcard:hover:not(.locked){border-color:var(--amber2);background:var(--s2)}
.qcard:hover:not(.locked)::before{background:var(--amber2)}
.qcard.main-q::before{background:var(--amber2)}
.qcard.main-q{border-color:#1a120a}
.qcard.main-q:hover:not(.locked){border-color:var(--amber)}
.qcard.main-q:hover:not(.locked)::before{background:var(--amber)}
.qcard.locked{opacity:.35;cursor:not-allowed}
.qtype{font-size:11px;letter-spacing:.25em;text-transform:uppercase;color:var(--t3);margin-bottom:5px;display:flex;align-items:center;gap:7px}
.qtype.mt{color:var(--amber2)}
.qtitle{font-family:var(--fb);font-size:18px;color:var(--white);margin-bottom:6px}
.qdesc{font-size:14px;color:var(--t3);line-height:1.7;margin-bottom:12px}
.qfooter{display:flex;align-items:flex-end;justify-content:space-between}
.qpts{font-size:13px;color:var(--amber)}
.qstat{font-size:11px;letter-spacing:.15em;text-transform:uppercase;padding:3px 9px;border:1px solid}
.qstat.s-open{color:var(--t3);border-color:var(--b1)}
.qstat.s-zealy{color:var(--blue);border-color:rgba(74,158,255,.3)}
.badge{display:inline-block;font-size:11px;letter-spacing:.1em;padding:2px 6px;
  background:var(--ag2);border:1px solid var(--amber2);color:var(--amber2);text-transform:uppercase}
/* ── LEADERBOARD */
.lb{border:1px solid var(--b1);background:var(--s1);overflow:hidden}
.lb-head{display:grid;grid-template-columns:44px 1fr 70px 90px 120px;
  padding:9px 18px;border-bottom:1px solid var(--b1);
  font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--t3)}
.lb-row{display:grid;grid-template-columns:44px 1fr 70px 90px 120px;
  padding:12px 18px;border-bottom:1px solid var(--b1);align-items:center;transition:background .15s}
.lb-row:last-child{border-bottom:none}
.lb-row:hover{background:var(--s2)}
.lb-row.me{background:rgba(212,168,83,.04);border-left:2px solid var(--amber2)}
.lb-rank{font-size:14px;color:var(--t3)} .lb-rank.top{color:var(--amber)}
.lb-addr{font-size:13px;color:var(--t1)}
.lb-num{font-size:13px;color:var(--t2);text-align:center}
.lb-pts{font-size:14px;color:var(--amber);text-align:right}
.lb-drop{font-size:12px;color:var(--green);text-align:right;letter-spacing:.05em}
.lb-empty{padding:48px;text-align:center;color:var(--t3);font-size:14px;line-height:2}
/* ── AIRDROP LEGEND */
.drop-legend{
  display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px
}
@media(max-width:600px){.drop-legend{grid-template-columns:1fr}}
.drop-leg-card{border:1px solid var(--b1);background:var(--s1);padding:14px 16px}
.drop-leg-title{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--t3);margin-bottom:6px}
.drop-leg-val{font-size:15px;color:var(--green);margin-bottom:4px}
.drop-leg-desc{font-size:13px;color:var(--t3);line-height:1.6}
/* ── LORE */
.lore-card{border:1px solid var(--b1);background:var(--s1);overflow:hidden;margin-bottom:10px;
  transition:border-color .2s}
.lore-card:hover{border-color:var(--amber2)}
.lore-inner{padding:22px 26px}
.lore-ep{font-size:11px;letter-spacing:.28em;color:var(--amber2);text-transform:uppercase;margin-bottom:8px}
.lore-title{font-family:var(--fd);font-size:16px;color:var(--white);margin-bottom:0}
.lore-footer{
  padding:12px 26px;border-top:1px solid var(--b1);background:var(--s2);
  display:flex;align-items:center;justify-content:space-between;
}
.lore-link{
  font-size:12px;letter-spacing:.15em;text-transform:uppercase;color:var(--amber2);
  text-decoration:none;transition:color .15s;
}
.lore-link:hover{color:var(--amber)}
.lore-arrow{color:var(--t3);font-size:13px}
/* ── MODAL */
.overlay{position:fixed;inset:0;background:rgba(4,4,7,.9);backdrop-filter:blur(6px);
  z-index:400;display:flex;align-items:center;justify-content:center;padding:18px;
  animation:fadein .2s ease}
@keyframes fadein{from{opacity:0}to{opacity:1}}
.modal{background:var(--s1);border:1px solid var(--amber2);
  max-width:520px;width:100%;padding:30px;position:relative;
  animation:slideup .22s ease;max-height:88vh;overflow-y:auto}
@keyframes slideup{from{transform:translateY(14px);opacity:0}to{transform:translateY(0);opacity:1}}
.modal::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;
  background:linear-gradient(to right,transparent,var(--amber),transparent)}
.mx{position:absolute;top:12px;right:14px;background:none;border:none;color:var(--t3);
  cursor:pointer;font-size:15px;transition:color .15s;padding:4px}
.mx:hover{color:var(--amber)}
.m-eye{font-size:12px;letter-spacing:.28em;color:var(--amber2);text-transform:uppercase;margin-bottom:9px}
.m-title{font-family:var(--fd);font-size:17px;color:var(--amber);margin-bottom:12px;line-height:1.5}
.m-desc{font-family:var(--fb);font-size:17px;color:var(--t1);line-height:1.85;margin-bottom:16px}
/* BUTTONS */
.sbtn{width:100%;font-family:var(--fm);font-size:13px;letter-spacing:.2em;text-transform:uppercase;
  padding:13px;background:var(--ag1);border:1px solid var(--amber);color:var(--amber);
  cursor:pointer;transition:all .2s}
.sbtn:hover:not(:disabled){background:rgba(212,168,83,.22);box-shadow:0 0 24px rgba(212,168,83,.14)}
.sbtn:disabled{opacity:.32;cursor:not-allowed}
.sbtn.tw-btn{background:rgba(29,161,242,.08);border-color:rgba(29,161,242,.4);color:#4a9eff}
.sbtn.tw-btn:hover:not(:disabled){background:rgba(29,161,242,.16)}
/* WALLETS */
.wallets{display:flex;flex-direction:column;gap:7px;margin-top:8px}
.woption{display:flex;align-items:center;gap:12px;padding:12px 16px;
  border:1px solid var(--b1);background:var(--bg);cursor:pointer;transition:all .2s;
  font-family:var(--fm);font-size:14px;color:var(--t1);letter-spacing:.05em;text-align:left;width:100%}
.woption:hover{border-color:var(--amber2);background:var(--ag1);color:var(--amber)}
/* SPINNER */
.spinner{width:28px;height:28px;border:1px solid var(--b2);border-top-color:var(--amber);
  border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.connecting{display:flex;flex-direction:column;align-items:center;gap:14px;padding:28px}
/* DIVIDER */
.div{height:1px;background:linear-gradient(to right,transparent,var(--b1),transparent);margin:22px 0}
/* TOAST */
.toast{position:fixed;bottom:24px;right:24px;background:var(--s1);border:1px solid var(--amber);
  padding:11px 18px;font-size:13px;color:var(--amber);letter-spacing:.1em;z-index:600;
  animation:toastin .28s ease;box-shadow:0 0 28px rgba(212,168,83,.14);max-width:300px}
@keyframes toastin{from{transform:translateY(14px);opacity:0}to{transform:translateY(0);opacity:1}}
/* SKELETON PULSE */
.skeleton{background:linear-gradient(90deg,var(--b1) 25%,var(--b2) 50%,var(--b1) 75%);
  background-size:200% 100%;animation:shimmer 1.4s infinite;border-radius:2px}
@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
/* ZEALY IFRAME MODAL */
.zealy-wrap{background:var(--s1);border:1px solid var(--amber2);
  width:100%;max-width:980px;height:88vh;
  display:flex;flex-direction:column;position:relative;animation:slideup .22s ease}
.zealy-wrap::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;
  background:linear-gradient(to right,transparent,var(--amber),transparent)}
.zealy-hdr{display:flex;align-items:center;justify-content:space-between;
  padding:11px 18px;border-bottom:1px solid var(--b1);flex-shrink:0}
.zealy-hdr-title{font-size:13px;color:var(--amber);letter-spacing:.16em;text-transform:uppercase;
  display:flex;align-items:center;gap:8px}
.zealy-iframe{flex:1;border:none;background:var(--bg)}
.zealy-foot{padding:8px 18px;border-top:1px solid var(--b1);flex-shrink:0;
  font-size:12px;color:var(--t3);letter-spacing:.07em;text-align:center;line-height:1.8}
.zealy-foot a{color:var(--amber2);text-decoration:none;transition:color .15s}
.zealy-foot a:hover{color:var(--amber)}
/* UTILS */
.tc{text-align:center} .cd{color:var(--t3)} .ca{color:var(--amber)} .cg{color:var(--green)}
.s10{font-size:13px} .s9{font-size:12px} .ls{letter-spacing:.1em}
.mt8{margin-top:8px} .mt12{margin-top:12px} .mt16{margin-top:16px}
.mb8{margin-bottom:8px} .mb12{margin-bottom:12px} .mb16{margin-bottom:16px}
.flex{display:flex} .fc{display:flex;flex-direction:column} .ai{align-items:center} .jb{justify-content:space-between} .g8{gap:8px}
`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmt  = a => a && a.length >= 9 ? a.slice(0,5)+"..."+a.slice(-4) : (a || "?");
const fmtN = n => n >= 1_000_000 ? (n/1_000_000).toFixed(1)+"M" : n >= 1000 ? (n/1000).toFixed(1)+"K" : String(n);

// Strip [MAIN] / [SIDE] tags from display title
const cleanTitle = t => t?.replace(/\[(MAIN|SIDE|main|side)\]/gi, "").trim();

// Extract plain text from Zealy's ProseMirror rich-text description object
function extractDesc(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (node.text) return node.text;
  if (Array.isArray(node.content)) {
    return node.content
      .filter(n => n.type !== "image" && n.type !== "horizontalRule")
      .map(extractDesc)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function MazeQuest() {
  const [tab, setTab] = useState("quests");

  // ── Real Solana wallet (via @solana/wallet-adapter-react)
  const {
    wallets: adapterWallets,
    select,
    connecting: walletConnecting,
    connected,
    publicKey,
    disconnect: walletDisconnect,
  } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;

  // ── UI state
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [showTwModal,     setShowTwModal]     = useState(false);
  const [twConnecting,    setTwConnecting]    = useState(false);
  const [twitterHandle,   setTwitterHandle]   = useState(null);
  const [toast,           setToast]           = useState(null);
  const toastRef = useRef(null);

  // ── Token display (updated on-chain post-launch)
  const [burnedPct]  = useState(0);
  const [airdropPct] = useState(0);

  // ── Zealy data
  const [lb,               setLb]               = useState([]);
  const [totalParticipants,setTotalParticipants] = useState(0);
  const [zealyUser,        setZealyUser]         = useState(null);
  const [zealyQuests,      setZealyQuests]       = useState([]);
  const [zealyCategories,  setZealyCategories]   = useState({}); // { id → name }
  const [questsLoading,    setQuestsLoading]     = useState(true);
  const [lbLoading,        setLbLoading]         = useState(true);

  // ── Mount: load leaderboard + quests + categories
  useEffect(() => { loadLB(); loadZealyQuests(); loadZealyCategories(); }, []);

  // ── React to wallet connect / disconnect
  const prevPublicKey = useRef(null);
  useEffect(() => {
    const cur  = publicKey?.toBase58() ?? null;
    const prev = prevPublicKey.current?.toBase58() ?? null;
    prevPublicKey.current = publicKey;

    if (cur) {
      loadZealyUser(cur);
      // Restore saved Twitter handle
      try {
        const saved = localStorage.getItem(`mq:tw:${cur}`);
        if (saved) setTwitterHandle(saved);
      } catch {}
      toast_("✦ Wallet connected");
    } else if (prev) {
      setZealyUser(null);
      setTwitterHandle(null);
      toast_("✦ Wallet disconnected");
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicKey]);

  // ── Toast helper
  function toast_(msg, ms = 3500) {
    setToast(msg);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(null), ms);
  }

  // ── Fetch Zealy leaderboard (top 200)
  async function loadLB() {
    setLbLoading(true);
    try {
      const res = await fetch("/api/zealy/leaderboard?limit=200&page=1");
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.data)) {
          const mapped = data.data.map(u => ({
            addr:   u.connectedWallet || u.address || u.userId || "?",
            handle: u.twitterUsername ? `@${u.twitterUsername}` : (u.name || null),
            pts:    u.xp || 0,
            quests: u.numberOfQuests || 0,
          }));
          setLb(mapped);
          setTotalParticipants(data.totalRecords || mapped.length);
        }
      }
    } catch {}
    setLbLoading(false);
  }

  // ── Fetch live Zealy stats for connected wallet
  async function loadZealyUser(addr) {
    try {
      const res = await fetch(`/api/zealy/user/${addr}`);
      if (res.ok) {
        const data = await res.json();
        if (data.found) setZealyUser(data);
      }
    } catch {}
  }

  // ── Fetch published Zealy quests
  async function loadZealyQuests() {
    setQuestsLoading(true);
    try {
      const res = await fetch("/api/zealy/quests");
      if (res.ok) {
        const raw = await res.json();
        const arr = Array.isArray(raw) ? raw : (raw.quests || []);
        setZealyQuests(arr.filter(q => q.published !== false && q.archived !== true));
      }
    } catch {}
    setQuestsLoading(false);
  }

  // ── Fetch Zealy quest categories (id → name map)
  async function loadZealyCategories() {
    try {
      const res = await fetch("/api/zealy/categories");
      if (res.ok) {
        const raw = await res.json();
        // API returns array of {id, name} or {id, title} objects
        const arr = Array.isArray(raw) ? raw : (raw.data || raw.categories || []);
        const map = {};
        arr.forEach(c => { if (c.id) map[c.id] = c.name || c.title || c.id; });
        setZealyCategories(map);
      }
    } catch {}
  }

  // ── Wallet connect / disconnect
  function connectWallet(adapterName) {
    setShowWalletModal(false);
    select(adapterName);
  }
  function disconnect() { walletDisconnect().catch(console.error); }

  // ── Twitter OAuth 2.0 PKCE popup
  async function connectTwitter() {
    setTwConnecting(true);
    try {
      const res = await fetch("/api/auth/twitter/init");
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast_(`✦ ${err.error || "Twitter auth unavailable — add TWITTER_CLIENT_ID to .env"}`);
        setTwConnecting(false);
        return;
      }
      const { url } = await res.json();
      const popup = window.open(url, "twitter-auth", "width=600,height=700,left=200,top=100,scrollbars=yes");
      if (!popup) {
        toast_("✦ Allow popups for this site to connect X");
        setTwConnecting(false);
        return;
      }
      let settled = false;
      function cleanup() {
        window.removeEventListener("message", handleMsg);
        clearInterval(poll);
      }
      function handleMsg(event) {
        if (event.origin !== window.location.origin) return;
        if (event.data?.type === "TWITTER_AUTH") {
          settled = true; cleanup();
          const handle = event.data.handle;
          setTwitterHandle(handle);
          if (wallet) {
            try { localStorage.setItem(`mq:tw:${wallet}`, handle); } catch {}
          }
          setTwConnecting(false); setShowTwModal(false);
          toast_(`✦ X connected — ${handle}`);
        } else if (event.data?.type === "TWITTER_AUTH_ERROR") {
          settled = true; cleanup();
          setTwConnecting(false);
          toast_("✦ X connection cancelled or failed");
        }
      }
      window.addEventListener("message", handleMsg);
      const poll = setInterval(() => {
        if (popup.closed && !settled) { cleanup(); setTwConnecting(false); }
      }, 500);
    } catch {
      setTwConnecting(false);
      toast_("✦ Failed to start X auth");
    }
  }

  // ── Open quest on Zealy in a new tab (Zealy blocks iframes)
  function openZealyQuest(quest) {
    if (!wallet) { toast_("✦ Connect wallet first"); return; }
    const url = `${ZEALY_URL}/${quest.id}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  // ── Group quests by Zealy category (preserve Zealy order)
  // Returns array of { categoryId, categoryName, quests[] } in appearance order
  const questsByCategory = React.useMemo(() => {
    const groups = new Map(); // categoryId → {categoryId, categoryName, quests[]}
    for (const q of zealyQuests) {
      const cid = q.categoryId || "__none__";
      if (!groups.has(cid)) {
        const rawName = zealyCategories[cid] || "";
        groups.set(cid, { categoryId: cid, categoryName: rawName, quests: [] });
      }
      groups.get(cid).quests.push(q);
    }
    return Array.from(groups.values());
  }, [zealyQuests, zealyCategories]);

  // ── User stats derived from Zealy
  const myRank   = lb.findIndex(x => wallet && (
    x.addr === wallet || x.addr?.toLowerCase() === wallet?.toLowerCase()
  )) + 1;
  const userXP     = zealyUser?.xp ?? 0;
  const userQuests = zealyUser?.numberOfQuests ?? 0;
  const userRank   = zealyUser?.rank || myRank || null;

  // ── Airdrop estimate from leaderboard data
  // Tier 1: 50M split by XP among ALL participants
  // Tier 2: 50M for Top 100 — 1st place = 0.5% of total supply (5M tokens),
  //         remaining 45M distributed progressively by rank (higher rank = more)
  const TIER2_POOL   = 50_000_000;  // 5% of 1B
  const TIER2_FIRST  = 5_000_000;   // 0.5% of supply for rank #1
  const TIER2_REST   = TIER2_POOL - TIER2_FIRST; // 45M split among rank 2-100
  const TIER2_SLOTS  = 100;

  // Progressive weights for ranks 2-100: rank 2 gets most, rank 100 gets least
  const tier2Weights = (() => {
    const w = [];
    for (let r = 2; r <= TIER2_SLOTS; r++) w.push(TIER2_SLOTS + 1 - r); // 99,98,...,1
    const sum = w.reduce((a, b) => a + b, 0);
    return w.map(v => v / sum);
  })();

  function getTier2Drop(rank) {
    if (rank < 1 || rank > TIER2_SLOTS) return 0;
    if (rank === 1) return TIER2_FIRST;
    return Math.floor(TIER2_REST * tier2Weights[rank - 2]);
  }

  const totalLbPts = lb.reduce((s, x) => s + x.pts, 0);
  const myLbEntry  = lb.find(x => wallet && (
    x.addr === wallet || x.addr?.toLowerCase() === wallet?.toLowerCase()
  ));
  const myLbRank   = myLbEntry ? lb.indexOf(myLbEntry) + 1 : null;
  const broadDrop  = myLbEntry && totalLbPts > 0
    ? Math.floor((myLbEntry.pts / totalLbPts) * AIRDROP_BROAD) : 0;
  const myTier2    = myLbRank ? getTier2Drop(myLbRank) : 0;

  // ── Quest card renderer
  function QuestCard({ q, categoryName }) {
    const xp = q.rewards?.find(r => r.type === "xp")?.value
            ?? q.rewards?.[0]?.value
            ?? 0;
    // Extract plain text from Zealy's ProseMirror rich-text description
    const rawDesc = typeof q.description === "string"
      ? q.description
      : extractDesc(q.description);
    const shortDesc = rawDesc.length > 160 ? rawDesc.slice(0, 157) + "…" : rawDesc;
    const label = categoryName || "Quest";
    const isMain = /main/i.test(label);
    return (
      <div
        className={`qcard${isMain ? " main-q" : ""}`}
        onClick={() => openZealyQuest(q)}
      >
        <div className={`qtype${isMain ? " mt" : ""}`}>
          {label}
          <span style={{ color: "var(--blue)", fontSize: 9 }}>⬡ Zealy</span>
        </div>
        <div className="qtitle">{q.name}</div>
        {shortDesc && <div className="qdesc">{shortDesc}</div>}
        <div className="qfooter">
          <div className="qpts">+{xp} XP</div>
          <span className="qstat s-zealy">Open on Zealy →</span>
        </div>
      </div>
    );
  }

  // ── Quest skeleton loader
  function QuestSkeleton() {
    return (
      <div className="qcard" style={{ cursor: "default", pointerEvents: "none" }}>
        <div className="skeleton" style={{ height: 10, width: 80, marginBottom: 10 }}/>
        <div className="skeleton" style={{ height: 16, width: "60%", marginBottom: 8 }}/>
        <div className="skeleton" style={{ height: 11, width: "90%", marginBottom: 4 }}/>
        <div className="skeleton" style={{ height: 11, width: "70%", marginBottom: 12 }}/>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <div className="skeleton" style={{ height: 10, width: 60 }}/>
          <div className="skeleton" style={{ height: 10, width: 80 }}/>
        </div>
      </div>
    );
  }

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <>
      <style>{STYLE}</style>
      <div className="atm-noise"/><div className="atm-scan"/><div className="atm-vig"/>
      <div className="app">

        {/* SOCIAL BAR */}
        <div className="social-bar">
          {SOCIAL_LINKS.map(s => (
            <a key={s.label} className="soc-link" href={s.url}
              {...(s.internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              title={s.label}>
              <span className="soc-icon">{s.icon}</span>
              <span>{s.label}</span>
            </a>
          ))}
        </div>

        {/* HEADER */}
        <div className="hdr">
          <div className="hdr-eye">◈</div>
          <div className="hdr-logo">THE MAZE QUEST</div>
          <div className="hdr-tag">seek the light amidst the darkness</div>
          <div className="hdr-ca">
            CA:{" "}
            {TOKEN_CONTRACT
              ? <a href={`https://solscan.io/token/${TOKEN_CONTRACT}`} target="_blank" rel="noopener noreferrer">
                  {TOKEN_CONTRACT.slice(0,5)}…{TOKEN_CONTRACT.slice(-4)}
                </a>
              : <span style={{ color: "var(--t4)", fontStyle: "italic" }}>To Be Announced</span>
            }
          </div>
        </div>

        {/* BURN / AIRDROP BARS */}
        <div className="token-bars">
          <div className="tbar-card">
            <div className="tbar-header">
              <span className="tbar-label">🔥 Burn Progress</span>
              <div className="tbar-info">
                <div className="info-btn">i</div>
                <div className="info-tooltip">
                  40% of the supply (400M tokens) will be burned when the first player completes the last Main Quest. One-time, irreversible event.
                </div>
              </div>
            </div>
            <div className="tbar-nums">
              <span className="tbar-pct">{burnedPct.toFixed(1)}%</span>
              <span className="tbar-supply">0 / {fmtN(BURN_SUPPLY)} tokens</span>
            </div>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${burnedPct}%` }}/></div>
          </div>
          <div className="tbar-card">
            <div className="tbar-header">
              <span className="tbar-label">⬡ Airdrop Progress</span>
              <div className="tbar-info">
                <div className="info-btn">i</div>
                <div className="info-tooltip">
                  10% of supply (100M tokens) for the community. See the Leaderboard section for full distribution details.
                </div>
              </div>
            </div>
            <div className="tbar-nums">
              <span className="tbar-pct" style={{ color: "var(--green)" }}>{airdropPct.toFixed(1)}%</span>
              <span className="tbar-supply">0 / {fmtN(AIRDROP_SUPPLY)} tokens</span>
            </div>
            <div className="bar-track"><div className="bar-fill green" style={{ width: `${airdropPct}%` }}/></div>
          </div>
        </div>

        {/* TOP BAR */}
        <div className="topbar">
          <div className="topbar-left">
            {wallet && (
              twitterHandle
                ? <div className="tw-badge connected"><span>𝕏</span><span>{twitterHandle}</span></div>
                : <a className="tw-badge-btn" href={`https://zealy.io/cw/${ZEALY_SUB}`}
                    target="_blank" rel="noopener noreferrer">
                    𝕏 Connect X on Zealy
                  </a>
            )}
          </div>
          {wallet
            ? <div className="w-connected" onClick={disconnect} title="Click to disconnect">
                <div className="w-dot"/>
                <span className="w-addr">{fmt(wallet)}</span>
                {userXP > 0 && <span className="w-pts">⬡ {userXP.toLocaleString()} XP</span>}
              </div>
            : <button className="w-btn" onClick={() => setShowWalletModal(true)}>⬡ Connect Wallet</button>
          }
        </div>

        {/* STATS (only when wallet connected) */}
        {wallet && (
          <div className="stats">
            <div className="stat">
              <span className="stat-val">{userXP.toLocaleString()}</span>
              <span className="stat-lbl">Zealy XP</span>
            </div>
            <div className="stat">
              <span className="stat-val">{userQuests}</span>
              <span className="stat-lbl">Quests Done</span>
            </div>
            <div className="stat">
              <span className="stat-val">{userRank || "—"}</span>
              <span className="stat-lbl">Ranking</span>
            </div>
            <div className="stat">
              <span className="stat-val">{fmtN(totalParticipants)}</span>
              <span className="stat-lbl">Members</span>
            </div>
          </div>
        )}

        {/* NAV */}
        <div className="nav">
          {[
            { id: "quests", l: "⬡ Quests"      },
            { id: "lb",     l: "▲ Leaderboard"  },
            { id: "lore",   l: "◈ Lore & Tales" },
          ].map(t => (
            <button key={t.id} className={`nav-btn${tab === t.id ? " active" : ""}`} onClick={() => setTab(t.id)}>
              {t.l}
            </button>
          ))}
        </div>

        {/* ── QUESTS TAB */}
        {tab === "quests" && (
          <div>
            {!wallet && (
              <div className="tc" style={{ padding: "18px 0 28px", color: "var(--t3)", fontSize: 10, letterSpacing: ".12em" }}>
                Connect your wallet to track your Zealy progress
              </div>
            )}

            {questsLoading ? (
              <>
                <div className="sec-t">Loading…</div>
                <div className="quests">
                  {[1,2,3].map(i => <QuestSkeleton key={i}/>)}
                </div>
              </>
            ) : questsByCategory.length === 0 ? (
              <div className="tc cd s10 ls" style={{ padding: "32px 0" }}>
                No quests found. Check your Zealy community settings.
              </div>
            ) : (
              questsByCategory.map((group, idx) => {
                const catLabel = group.categoryName || `Group ${idx + 1}`;
                const isMain   = /main/i.test(catLabel);
                return (
                  <div key={group.categoryId}>
                    <div className="sec-t" style={isMain ? { color: "var(--amber)" } : {}}>
                      {isMain ? "🧩" : "🎯"} {catLabel}
                    </div>
                    <div className="quests">
                      {group.quests.map(q => (
                        <QuestCard key={q.id} q={q} categoryName={catLabel}/>
                      ))}
                    </div>
                  </div>
                );
              })
            )}

            {/* Open Zealy CTA */}
            <div style={{ textAlign: "center", marginTop: 8 }}>
              <a className="sbtn" href={ZEALY_URL} target="_blank" rel="noopener noreferrer"
                style={{ maxWidth: 360, display: "inline-block", textDecoration: "none" }}>
                ⬡ Open full questboard on Zealy
              </a>
            </div>
          </div>
        )}

        {/* ── LEADERBOARD TAB */}
        {tab === "lb" && (
          <div>
            <div className="drop-legend">
              <div className="drop-leg-card">
                <div className="drop-leg-title">⬡ Tier 1 — All Participants — 50M tokens</div>
                <div className="drop-leg-val">5% of supply</div>
                <div className="drop-leg-desc">
                  Distributed proportionally by XP among all quest participants.{" "}
                  {totalParticipants > 0
                    ? `${totalParticipants.toLocaleString()} members currently in the community.`
                    : ""}
                </div>
              </div>
              <div className="drop-leg-card">
                <div className="drop-leg-title">◈ Tier 2 — Top 100 — 50M tokens</div>
                <div className="drop-leg-val">5% of supply</div>
                <div className="drop-leg-desc">
                  Reserved for the Top 100 on the leaderboard. 1st place receives 0.5% of total supply (5M tokens). Remaining 45M distributed progressively by rank.
                </div>
              </div>
            </div>
            <div className="sec-t">🏆 Live Rankings — Zealy Community</div>
            <div className="lb">
              <div className="lb-head">
                <span>#</span>
                <span>User</span>
                <span style={{ textAlign: "center" }}>Quests</span>
                <span style={{ textAlign: "right" }}>XP</span>
                <span style={{ textAlign: "right" }}>Est. Airdrop</span>
              </div>
              {lbLoading ? (
                <div className="lb-empty">
                  <div className="spinner" style={{ margin: "0 auto 14px" }}/>
                  <div>Loading leaderboard…</div>
                </div>
              ) : lb.length === 0 ? (
                <div className="lb-empty">
                  The board is empty.<br/>
                  <span style={{ color: "var(--amber)" }}>Be the first wanderer to enter.</span>
                </div>
              ) : (
                lb.slice(0, 200).map((e, i) => {
                  const rank = i + 1;
                  const tier1 = totalLbPts > 0 ? Math.floor((e.pts / totalLbPts) * AIRDROP_BROAD) : 0;
                  const tier2 = getTier2Drop(rank);
                  const estDrop = tier1 + tier2;
                  const isMe    = wallet && (
                    e.addr === wallet || e.addr?.toLowerCase() === wallet?.toLowerCase()
                  );
                  const addrFmt = fmt(e.addr);
                  return (
                    <div key={e.addr || i} className={`lb-row${isMe ? " me" : ""}`}>
                      <span className={`lb-rank${i < 3 ? " top" : ""}`}>
                        {i === 0 ? "◈" : i === 1 ? "▲" : i === 2 ? "▽" : rank}
                      </span>
                      <span className="lb-addr">
                        {e.handle && (
                          <a href={`https://x.com/${e.handle.replace("@","")}`}
                            target="_blank" rel="noopener noreferrer"
                            style={{ color: "var(--blue)", marginRight: 6, textDecoration: "none" }}
                            onClick={ev => ev.stopPropagation()}>
                            {e.handle}
                          </a>
                        )}
                        {addrFmt}
                        {isMe && <span className="badge" style={{ marginLeft: 6 }}>You</span>}
                      </span>
                      <span className="lb-num">{e.quests || 0}</span>
                      <span className="lb-pts">{e.pts.toLocaleString()}</span>
                      <span className="lb-drop">{estDrop > 0 ? `≈${fmtN(estDrop)}` : "—"}</span>
                    </div>
                  );
                })
              )}
            </div>

            {/* User airdrop estimate */}
            {wallet && (
              <div style={{ marginTop: 10, padding: "14px 18px", border: "1px solid var(--b1)", background: "var(--s1)", fontSize: 10, color: "var(--t3)", lineHeight: 1.9 }}>
                {zealyUser && zealyUser.found !== false ? (
                  <>
                    Your XP: <span style={{ color: "var(--amber)" }}>{userXP.toLocaleString()}</span>
                    {" · "}Rank: <span style={{ color: "var(--amber)" }}>{userRank || "—"}</span>
                    <br/>
                    Tier 1 (all participants):{" "}
                    <span style={{ color: "var(--green)", fontFamily: "var(--fd)", fontSize: 13 }}>
                      {broadDrop > 0 ? `≈${fmtN(broadDrop)}` : "—"}
                    </span>{" "}tokens
                    {myTier2 > 0 && (
                      <>
                        {" · "}Tier 2 (top 100):{" "}
                        <span style={{ color: "var(--amber)", fontFamily: "var(--fd)", fontSize: 13 }}>
                          ≈{fmtN(myTier2)}
                        </span>{" "}tokens
                      </>
                    )}
                    <br/>
                    Total estimated:{" "}
                    <span style={{ color: "var(--green)", fontFamily: "var(--fd)", fontSize: 14 }}>
                      ≈{fmtN(broadDrop + myTier2)}
                    </span>{" "}tokens
                    <span style={{ color: "var(--t4)", marginLeft: 6 }}>· Final amount calculated at Maze completion.</span>
                  </>
                ) : (
                  <>
                    Connect your wallet on Zealy to see your rank and airdrop estimate.{" "}
                    <a className="sbtn" href={`https://zealy.io/cw/${ZEALY_SUB}`} target="_blank" rel="noopener noreferrer"
                      style={{ display: "inline", width: "auto", padding: "4px 14px", marginLeft: 8, fontSize: 9, textDecoration: "none" }}>
                      Open Zealy
                    </a>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── LORE TAB */}
        {tab === "lore" && (
          <div>
            <div className="sec-t">Tales from the Maze</div>
            {TALES.map((t, i) => (
              <div key={i} className="lore-card">
                <div className="lore-inner">
                  <div className="lore-ep">{t.ep}</div>
                  <div className="lore-title">{t.title}</div>
                </div>
                <div className="lore-footer">
                  <a className="lore-link" href={t.url} target="_blank" rel="noopener noreferrer">
                    Read on Paragraph →
                  </a>
                  <span className="lore-arrow">◈</span>
                </div>
              </div>
            ))}
            <div className="div"/>
            <div className="tc cd s9" style={{ letterSpacing: ".12em", lineHeight: 2 }}>
              New fragments surface as wanderers progress through the Maze.<br/>
              Follow{" "}
              <a href="https://paragraph.com/@the-maze" target="_blank" rel="noopener noreferrer"
                style={{ color: "var(--amber2)", textDecoration: "none" }}>
                @the-maze on Paragraph
              </a>{" "}
              to be notified of new fragments.
            </div>
          </div>
        )}

      </div>{/* /app */}

      {/* ── WALLET MODAL */}
      {showWalletModal && (
        <div className="overlay" onClick={() => !walletConnecting && setShowWalletModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <button className="mx" onClick={() => !walletConnecting && setShowWalletModal(false)}>✕</button>
            {walletConnecting ? (
              <div className="connecting">
                <div className="spinner"/>
                <div style={{ color: "var(--t2)", fontSize: 11, letterSpacing: ".1em" }}>Connecting…</div>
                <div style={{ color: "var(--amber)", fontSize: 10 }}>Approve the connection in your wallet</div>
              </div>
            ) : (
              <>
                <div className="m-eye">Connect Wallet</div>
                <div className="m-title">Choose your Solana wallet</div>
                <div className="wallets">
                  {[...adapterWallets]
                    .sort((a, b) => {
                      const order = { Installed: 0, Loadable: 1, NotDetected: 2, Unsupported: 3 };
                      return (order[a.readyState] ?? 3) - (order[b.readyState] ?? 3);
                    })
                    .map(w => {
                      const installed = w.readyState === WalletReadyState.Installed;
                      const loadable  = w.readyState === WalletReadyState.Loadable;
                      return (
                        <button key={w.adapter.name} className="woption"
                          onClick={() => connectWallet(w.adapter.name)}>
                          <img src={w.adapter.icon} alt={w.adapter.name}
                            style={{ width: 26, height: 26, borderRadius: 4, objectFit: "contain" }}/>
                          <span>{w.adapter.name}</span>
                          {installed && (
                            <span style={{ marginLeft: "auto", fontSize: 8, color: "var(--green)", letterSpacing: ".1em" }}>DETECTED</span>
                          )}
                          {!installed && !loadable && (
                            <span style={{ marginLeft: "auto", fontSize: 8, color: "var(--t3)", letterSpacing: ".1em" }}>NOT INSTALLED</span>
                          )}
                        </button>
                      );
                    })}
                </div>
                <div style={{ marginTop: 12, fontSize: 9, color: "var(--t3)", lineHeight: 1.8, letterSpacing: ".05em" }}>
                  Don't have a wallet? Download{" "}
                  <a href="https://phantom.app" target="_blank" rel="noopener noreferrer"
                    style={{ color: "var(--amber2)", textDecoration: "none" }}>Phantom</a>{" "}or{" "}
                  <a href="https://solflare.com" target="_blank" rel="noopener noreferrer"
                    style={{ color: "var(--amber2)", textDecoration: "none" }}>Solflare</a>.
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── TWITTER MODAL */}
      {showTwModal && (
        <div className="overlay" onClick={() => !twConnecting && setShowTwModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 380 }}>
            <button className="mx" onClick={() => !twConnecting && setShowTwModal(false)}>✕</button>
            {twConnecting ? (
              <div className="connecting">
                <div className="spinner"/>
                <div style={{ color: "#4a9eff", fontSize: 11 }}>Connecting to X / Twitter...</div>
              </div>
            ) : (
              <>
                <div className="m-eye">Connect X / Twitter</div>
                <div className="m-title">Verify your identity</div>
                <div className="m-desc" style={{ fontSize: 14 }}>
                  Connecting your X account links your handle to your wallet, making you identifiable in the leaderboard.
                </div>
                <div style={{ padding: "12px 14px", border: "1px solid #1a3a4a", background: "rgba(29,161,242,.05)", fontSize: 10, color: "#4a6a8a", lineHeight: 1.8, marginBottom: 16 }}>
                  We only verify account ownership. No DMs, no follows, no data stored beyond your handle.
                </div>
                <button className="sbtn tw-btn" onClick={connectTwitter}>𝕏 Connect with X</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
