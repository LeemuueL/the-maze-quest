import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const ACCESS_CODE = "themaze";

const BOOT_LINES = [
  { text: "PARALAX CORP SECURE TERMINAL v4.7.2", color: "var(--c-amber)", delay: 0 },
  { text: "COPYRIGHT 2047 — PARALAX CORPORATION. ALL RIGHTS RESERVED.", color: "var(--c-dim)", delay: 280 },
  { text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", color: "var(--c-border)", delay: 560 },
  { text: "INITIALIZING HUMAN EFFICIENCY PROTOCOL HEP-9...", color: "var(--c-text)", delay: 840 },
  { text: "LOADING FREELANCER REGISTRY.................. [OK]", color: "var(--c-green)", delay: 1200 },
  { text: "VERIFYING EXPEDITION MODULES................. [OK]", color: "var(--c-green)", delay: 1480 },
  { text: "CONNECTING TO THE MAZE NETWORK............... [OK]", color: "var(--c-green)", delay: 1760 },
  { text: "SYNCING COMPANY HIGHLIGHTS DATABASE.......... [OK]", color: "var(--c-green)", delay: 2040 },
  { text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", color: "var(--c-border)", delay: 2320 },
  { text: "SYSTEM STATUS      ›  ONLINE", color: "var(--c-green)", delay: 2600 },
  { text: "ACTIVE FREELANCERS ›  4,821", color: "var(--c-blue)", delay: 2780 },
  { text: "QUEUED EXPEDITIONS ›  42", color: "var(--c-blue)", delay: 2960 },
  { text: "MAZE CREDITS POOL  ›  100,000,000 $MAZE ALLOCATED", color: "var(--c-amber)", delay: 3140 },
  { text: "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━", color: "var(--c-border)", delay: 3420 },
  { text: "ENTER ACCESS CODE TO CONTINUE.", color: "var(--c-text)", delay: 3700 },
];

const STYLE = `
@import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=VT323&display=swap');

:root {
  --c-bg: #05050d;
  --c-screen: #07070f;
  --c-amber: #f0a020;
  --c-amber-dim: rgba(240,160,32,0.15);
  --c-amber-glow: rgba(240,160,32,0.35);
  --c-green: #00d68a;
  --c-green-dim: rgba(0,214,138,0.12);
  --c-red: #ff3355;
  --c-red-dim: rgba(255,51,85,0.12);
  --c-blue: #4fa3ff;
  --c-blue-dim: rgba(79,163,255,0.12);
  --c-text: #d8cfa0;
  --c-dim: #6a6450;
  --c-border: #2a2820;
  --c-border2: #3a3828;
  --fm: 'Share Tech Mono', monospace;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body { background: var(--c-bg); }

/* ── ROOT ── */
.lp {
  position: relative;
  width: 100%;
  min-height: 100vh;
  background: var(--c-bg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: var(--fm);
  overflow: hidden;
}

/* ── CRT EFFECTS ── */
.lp-scanlines {
  position: fixed; inset: 0; pointer-events: none; z-index: 100;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0,0,0,0.04) 2px,
    rgba(0,0,0,0.04) 4px
  );
}
.lp-vignette {
  position: fixed; inset: 0; pointer-events: none; z-index: 99;
  background: radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.75) 100%);
}
.lp-noise {
  position: fixed; inset: 0; pointer-events: none; z-index: 98; opacity: 0.18;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.08'/%3E%3C/svg%3E");
}

/* ── MAIN TERMINAL CONTAINER ── */
.lp-terminal {
  position: relative; z-index: 10;
  width: 100%; max-width: 780px;
  margin: 0 auto;
  padding: 20px;
}

/* ── CORNER MARKERS ── */
.lp-terminal::before,
.lp-terminal::after {
  content: '';
  position: absolute;
  width: 20px; height: 20px;
  border-color: var(--c-amber);
  border-style: solid;
}
.lp-terminal::before {
  top: 0; left: 0;
  border-width: 2px 0 0 2px;
}
.lp-terminal::after {
  bottom: 0; right: 0;
  border-width: 0 2px 2px 0;
}

.lp-inner {
  position: relative;
  border: 1px solid var(--c-border2);
  background: rgba(7,7,15,0.9);
  padding: 32px 36px 36px;
}
.lp-inner::before,
.lp-inner::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border-color: var(--c-dim);
  border-style: solid;
}
.lp-inner::before {
  top: 0; right: 0;
  border-width: 1px 1px 0 0;
}
.lp-inner::after {
  bottom: 0; left: 0;
  border-width: 0 0 1px 1px;
}

/* ── HEADER BAR ── */
.lp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--c-border2);
}

.lp-logo-block {
  display: flex;
  align-items: center;
  gap: 14px;
}

.lp-logo-mark {
  font-size: 32px;
  color: var(--c-amber);
  line-height: 1;
  filter: drop-shadow(0 0 10px var(--c-amber-glow));
  animation: lpGlow 3s ease-in-out infinite;
}

@keyframes lpGlow {
  0%, 100% { filter: drop-shadow(0 0 6px rgba(240,160,32,0.3)); }
  50%       { filter: drop-shadow(0 0 18px rgba(240,160,32,0.7)); }
}

.lp-logo-text {
  display: flex;
  flex-direction: column;
}

.lp-company {
  font-size: 20px;
  letter-spacing: 0.28em;
  color: var(--c-amber);
  text-shadow: 0 0 30px var(--c-amber-glow);
  line-height: 1;
}

.lp-division {
  font-size: 10px;
  letter-spacing: 0.22em;
  color: var(--c-dim);
  margin-top: 4px;
  text-transform: uppercase;
}

.lp-status-badge {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  letter-spacing: 0.18em;
  color: var(--c-green);
  border: 1px solid rgba(0,214,138,0.25);
  padding: 5px 12px;
  background: var(--c-green-dim);
}

.lp-status-dot {
  width: 6px; height: 6px;
  border-radius: 50%;
  background: var(--c-green);
  animation: lpBlink 1.4s step-end infinite;
}

@keyframes lpBlink {
  0%, 100% { opacity: 1; }
  50%       { opacity: 0.2; }
}

/* ── BOOT CONSOLE ── */
.lp-console {
  min-height: 280px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.lp-line {
  font-size: 12px;
  letter-spacing: 0.08em;
  line-height: 1.7;
  white-space: pre;
  animation: lpLineIn 0.15s ease-out;
}

@keyframes lpLineIn {
  from { opacity: 0; transform: translateX(-4px); }
  to   { opacity: 1; transform: translateX(0); }
}

/* ── PROMPT ── */
.lp-prompt-wrap {
  border-top: 1px solid var(--c-border2);
  padding-top: 20px;
  animation: lpFadeIn 0.4s ease-out;
}

@keyframes lpFadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.lp-prompt-label {
  font-size: 11px;
  letter-spacing: 0.2em;
  color: var(--c-dim);
  margin-bottom: 10px;
  text-transform: uppercase;
}

.lp-prompt-row {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(240,160,32,0.03);
  border: 1px solid var(--c-border2);
  padding: 12px 16px;
  transition: border-color 0.2s;
}

.lp-prompt-row:focus-within {
  border-color: rgba(240,160,32,0.4);
  background: rgba(240,160,32,0.05);
}

.lp-prompt-row.error {
  border-color: rgba(255,51,85,0.5);
  background: var(--c-red-dim);
  animation: lpShake 0.35s ease-out;
}

.lp-prompt-row.success {
  border-color: rgba(0,214,138,0.5);
  background: var(--c-green-dim);
}

@keyframes lpShake {
  0%, 100% { transform: translateX(0); }
  20%       { transform: translateX(-6px); }
  40%       { transform: translateX(6px); }
  60%       { transform: translateX(-4px); }
  80%       { transform: translateX(4px); }
}

.lp-prompt-arrow {
  font-size: 14px;
  color: var(--c-amber);
  flex-shrink: 0;
  user-select: none;
}

.lp-prompt-row.error .lp-prompt-arrow { color: var(--c-red); }
.lp-prompt-row.success .lp-prompt-arrow { color: var(--c-green); }

.lp-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-family: var(--fm);
  font-size: 14px;
  letter-spacing: 0.25em;
  color: var(--c-amber);
  caret-color: var(--c-amber);
}

.lp-input::placeholder {
  color: var(--c-border2);
  letter-spacing: 0.15em;
}

.lp-input.error { color: var(--c-red); caret-color: var(--c-red); }
.lp-input.success { color: var(--c-green); caret-color: var(--c-green); }

.lp-enter-key {
  font-family: var(--fm);
  font-size: 10px;
  letter-spacing: 0.15em;
  color: var(--c-dim);
  border: 1px solid var(--c-border2);
  padding: 3px 8px;
  background: transparent;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
  text-transform: uppercase;
  flex-shrink: 0;
}

.lp-enter-key:hover {
  color: var(--c-amber);
  border-color: rgba(240,160,32,0.4);
  background: var(--c-amber-dim);
}

/* ── FEEDBACK LINE ── */
.lp-feedback {
  margin-top: 10px;
  font-size: 11px;
  letter-spacing: 0.18em;
  min-height: 18px;
  transition: all 0.2s;
}

.lp-feedback.error { color: var(--c-red); }
.lp-feedback.success { color: var(--c-green); }
.lp-feedback.idle { color: transparent; }

/* ── FOOTER BAR ── */
.lp-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 28px;
  padding-top: 16px;
  border-top: 1px solid var(--c-border);
}

.lp-footer-left {
  font-size: 10px;
  letter-spacing: 0.16em;
  color: var(--c-border2);
  text-transform: uppercase;
}

.lp-footer-right {
  display: flex;
  gap: 16px;
}

.lp-footer-stat {
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--c-border2);
  text-transform: uppercase;
}

.lp-footer-stat span {
  color: var(--c-blue);
  margin-left: 4px;
}

/* ── LOADING DOTS (while booting) ── */
.lp-loading {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
}

.lp-loading-dot {
  width: 4px; height: 4px;
  border-radius: 50%;
  background: var(--c-amber);
  animation: lpDotPulse 1.2s ease-in-out infinite;
}

.lp-loading-dot:nth-child(2) { animation-delay: 0.2s; }
.lp-loading-dot:nth-child(3) { animation-delay: 0.4s; }

@keyframes lpDotPulse {
  0%, 100% { opacity: 0.2; transform: scale(0.8); }
  50%       { opacity: 1;   transform: scale(1.2); }
}

/* ── MOBILE ── */
@media (max-width: 600px) {
  .lp-terminal { padding: 12px; }
  .lp-inner { padding: 20px 18px 24px; }
  .lp-company { font-size: 15px; letter-spacing: 0.18em; }
  .lp-console { min-height: 200px; }
  .lp-line { font-size: 10px; white-space: pre-wrap; }
  .lp-footer { flex-direction: column; gap: 8px; align-items: flex-start; }
  .lp-footer-right { gap: 10px; }
  .lp-status-badge { display: none; }
}
`;

export default function LandingPage() {
  const navigate = useNavigate();
  const [visibleLines, setVisibleLines] = useState([]);
  const [bootDone, setBootDone] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [state, setState] = useState("idle"); // idle | error | success
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const inputRef = useRef(null);

  // Boot sequence
  useEffect(() => {
    const timers = BOOT_LINES.map((line, i) =>
      setTimeout(() => {
        setVisibleLines(prev => [...prev, { ...line, id: i }]);
        if (i === BOOT_LINES.length - 1) {
          setTimeout(() => {
            setBootDone(true);
          }, 300);
        }
      }, line.delay)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  // Focus input after boot
  useEffect(() => {
    if (bootDone && inputRef.current) {
      inputRef.current.focus();
    }
  }, [bootDone]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    const val = inputValue.trim().toLowerCase();
    if (val === ACCESS_CODE) {
      setState("success");
      setFeedbackMsg("ACCESS GRANTED — LOADING THE MAZE...");
      setTimeout(() => navigate("/quest"), 1400);
    } else {
      setState("error");
      setFeedbackMsg("ACCESS DENIED — INVALID CODE. TRY AGAIN.");
      setTimeout(() => {
        setState("idle");
        setFeedbackMsg("");
        setInputValue("");
        if (inputRef.current) inputRef.current.focus();
      }, 1800);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <>
      <style>{STYLE}</style>
      <div className="lp">
        {/* CRT Effects */}
        <div className="lp-scanlines" />
        <div className="lp-vignette" />
        <div className="lp-noise" />

        {/* Terminal window */}
        <div className="lp-terminal">
          <div className="lp-inner">

            {/* Header */}
            <div className="lp-header">
              <div className="lp-logo-block">
                <div className="lp-logo-mark">◈</div>
                <div className="lp-logo-text">
                  <div className="lp-company">PARALAX</div>
                  <div className="lp-division">EMPLOYEE ACCESS PORTAL · CLASSIFIED</div>
                </div>
              </div>
              <div className="lp-status-badge">
                <div className="lp-status-dot" />
                SYSTEM ONLINE
              </div>
            </div>

            {/* Boot console */}
            <div className="lp-console">
              {visibleLines.map((line) => (
                <div
                  key={line.id}
                  className="lp-line"
                  style={{ color: line.color }}
                >
                  {line.text}
                </div>
              ))}
              {!bootDone && (
                <div className="lp-loading">
                  <div className="lp-loading-dot" />
                  <div className="lp-loading-dot" />
                  <div className="lp-loading-dot" />
                </div>
              )}
            </div>

            {/* Password prompt */}
            {bootDone && (
              <div className="lp-prompt-wrap">
                <div className="lp-prompt-label">Access Code Required</div>
                <form onSubmit={handleSubmit}>
                  <div className={`lp-prompt-row ${state}`}>
                    <span className="lp-prompt-arrow">&gt;_</span>
                    <input
                      ref={inputRef}
                      type="password"
                      className={`lp-input ${state}`}
                      value={inputValue}
                      onChange={e => setInputValue(e.target.value)}
                      onKeyDown={handleKey}
                      placeholder="enter access code..."
                      disabled={state === "success"}
                      autoComplete="off"
                      spellCheck="false"
                    />
                    <button
                      type="submit"
                      className="lp-enter-key"
                      disabled={state === "success"}
                    >
                      ENTER ↵
                    </button>
                  </div>
                </form>
                <div className={`lp-feedback ${state}`}>
                  {feedbackMsg || "\u00A0"}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="lp-footer">
              <div className="lp-footer-left">
                THE MAZE EXPERIMENT · PARALAX CORP 2047
              </div>
              <div className="lp-footer-right">
                <div className="lp-footer-stat">
                  FREELANCERS <span>4,821</span>
                </div>
                <div className="lp-footer-stat">
                  EXPEDITIONS <span>42</span>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </>
  );
}
