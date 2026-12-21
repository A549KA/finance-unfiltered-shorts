import React from "react";
import {
  AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, Easing, staticFile, Img, OffthreadVideo, random,
} from "remotion";

const STORY = React.createContext(false);
const F = "IT, 'Inter Tight', Inter, system-ui, sans-serif";
const FontFace = () => (
  <style>{`@font-face{font-family:IT;src:url(${staticFile("InterTight.woff2")}) format('woff2');font-weight:100 900;}`}</style>
);

type Word = { w: string; s: number; e: number };
type Scene = { text: string; visual: string; args?: any; hl?: string[]; start: number; len: number; words: Word[]; hits?: number[]; bg?: string; bgDim?: number; bgFrom?: number };
export type NewsProps = { fps: number; total: number; accent: string; kicker: string; date: string; ticker: string[]; source: string; story?: boolean; scenes: Scene[] };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const useT = () => { const f = useCurrentFrame(); const { fps } = useVideoConfig(); return f / fps; };
const ACC = React.createContext("#ff2d3d");

/* ---------------- background ---------------- */
const Background: React.FC = () => {
  const t = useT(); const acc = React.useContext(ACC);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 30%, #121826 0%, #07090f 55%, #030406 100%)" }}>
      <AbsoluteFill style={{ opacity: 0.18, backgroundImage: "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${(t * 30) % 60}px`, maskImage: "radial-gradient(70% 60% at 50% 40%, #000 30%, transparent 80%)" }} />
      <div style={{ position: "absolute", width: 1400, height: 1400, left: -160 + Math.sin(t * 0.6) * 120, top: -100 + Math.cos(t * 0.5) * 90, background: `radial-gradient(closest-side, ${acc}38, transparent)` }} />
      <div style={{ position: "absolute", width: 1200, height: 1200, left: Math.cos(t * 0.4) * 160, top: 700 + Math.sin(t * 0.7) * 120, background: "radial-gradient(closest-side, #2a6bff22, transparent)" }} />
    </AbsoluteFill>
  );
};
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: 0.06, mixBlendMode: "overlay", backgroundImage: `url(${staticFile("grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px` }} />;
};

/* ---------------- chrome ---------------- */
const Header: React.FC<{ kicker: string; date: string; total: number }> = ({ kicker, date, total }) => {
  const t = useT(); const acc = React.useContext(ACC);
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t * 4));
  return (
    <>
      <div style={{ position: "absolute", top: 0, left: 0, height: 10, width: `${Math.min(1, t / total) * 100}%`, background: acc, boxShadow: `0 0 20px ${acc}` }} />
      <div style={{ position: "absolute", top: 64, left: 56, right: 56, display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: F }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, background: acc, color: "#fff", padding: "12px 22px", borderRadius: 10, fontWeight: 900, fontSize: 34, letterSpacing: "0.06em" }}>
            <span style={{ width: 16, height: 16, borderRadius: 8, background: "#fff", opacity: pulse }} />{kicker}
          </div>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 30, letterSpacing: "0.02em", opacity: 0.92 }}>FINANCE<span style={{ color: acc }}> UNFILTERED</span></div>
        </div>
        <div style={{ color: "rgba(255,255,255,.6)", fontWeight: 700, fontSize: 26, letterSpacing: "0.08em" }}>{date}</div>
      </div>
    </>
  );
};
const Ticker: React.FC<{ items: string[] }> = ({ items }) => {
  const t = useT();
  const str = items.join("     ●     ");
  return (
    <div style={{ position: "absolute", top: 150, left: 0, right: 0, height: 64, background: "rgba(255,255,255,.06)", borderTop: "1px solid rgba(255,255,255,.12)", borderBottom: "1px solid rgba(255,255,255,.12)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 13, whiteSpace: "nowrap", left: 40 - ((t * 140) % (str.length * 17 + 1080)), fontFamily: F, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,.85)", letterSpacing: "0.04em" }}>
        {(str + "     ●     " + str).split(/(▲[^●]*|▼[^●]*)/).map((p, i) => <span key={i} style={{ color: p.startsWith("▲") ? "#21d07a" : p.startsWith("▼") ? "#ff4d5a" : undefined }}>{p}</span>)}
      </div>
    </div>
  );
};

/* ---------------- captions ---------------- */
const Captions: React.FC<{ sc: Scene; first?: boolean }> = ({ sc, first }) => {
  const t = useT(); const acc = React.useContext(ACC); const { fps } = useVideoConfig(); const f = useCurrentFrame();
  const chunks: Word[][] = []; let cur: Word[] = [];
  const mx = first ? 6 : 3; sc.words.forEach((w) => { cur.push(w); if (cur.length >= mx || (!first && /[.,?!:]$/.test(w.w)) || (first && /[.?!]$/.test(w.w))) { chunks.push(cur); cur = []; } });
  if (cur.length) chunks.push(cur);
  if (!chunks.length) return null;
  let ci = 0; chunks.forEach((c, i) => { if (t >= c[0].s - 0.05) ci = i; });
  const ch = chunks[ci];
  const hl = (sc.hl || []).map((x) => x.toLowerCase().replace(/[.,?!:]/g, ""));
  const story = React.useContext(STORY);
  if (story) {
    return (
      <div style={{ position: "absolute", top: 1290, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "6px 20px", fontFamily: F }}>
        {ch.map((w, i) => {
          const on = t >= w.s - 0.03; const k = spring({ frame: f - Math.round((w.s - 0.03) * fps), fps, config: { damping: 16, stiffness: 200 } });
          const clean = w.w.replace(/[.,?!:]/g, "").toLowerCase(); const isHl = hl.includes(clean);
          return (<span key={ci + "-" + i} style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.12, letterSpacing: "-0.01em", color: isHl ? "#ffd166" : "#fff", opacity: on ? 1 : 0, transform: `translateY(${(1 - k) * 22}px)`, textShadow: "0 4px 22px rgba(0,0,0,.9), 0 0 3px rgba(0,0,0,1)" }}>{w.w.replace(/[,:]$/, "")}</span>);
        })}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", top: 1230, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 22px", fontFamily: F }}>
      {ch.map((w, i) => {
        const on = (first && ci === 0) || t >= w.s - 0.03; const k = (first && ci === 0) ? 1 : spring({ frame: f - Math.round((w.s - 0.03) * fps), fps, config: { damping: 12, stiffness: 220 } });
        const clean = w.w.replace(/[.,?!:]/g, "").toLowerCase();
        const isHl = hl.includes(clean);
        const active = t >= w.s - 0.03 && t < w.e + 0.08;
        return (
          <span key={ci + "-" + i} style={{
            fontSize: 96, fontWeight: 900, lineHeight: 1.08, letterSpacing: "-0.02em", textTransform: "uppercase",
            color: isHl ? acc : "#fff", opacity: on ? 1 : 0, transform: `translateY(${(1 - k) * 30}px) scale(${active ? 1.06 : 1})`,
            textShadow: "0 6px 24px rgba(0,0,0,.8), 0 0 2px rgba(0,0,0,1)", WebkitTextStroke: "2px rgba(0,0,0,.35)",
          }}>{w.w.replace(/[,:]$/, "")}</span>
        );
      })}
    </div>
  );
};

/* ---------------- visuals ---------------- */
const enter = (f: number, fps: number, d = 0) => spring({ frame: f - d, fps, config: { damping: 14, stiffness: 140 } });
const fmtNum = (v: number, a: any) => {
  const d = a.decimals ?? 0; const s = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  return `${v < 0 ? "−" : a.plus && v > 0 ? "+" : ""}${a.prefix || ""}${s}${a.suffix || ""}`;
};

const Coin: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const acc = React.useContext(ACC);
  const at = a.split === false ? 999 : (a.at ?? 1.0); const sp = interpolate(t, [at, at + 0.5], [0, 1], { ...clamp, easing: ease });
  const rot = t < at ? t * 260 : at * 260 + (t - at) * 30;
  const face = (clip: string, dx: number, dr: number, dy: number) => (
    <div style={{ position: "absolute", left: 240, top: 420, width: 600, height: 600, transform: `translate(${dx * sp}px, ${dy * sp}px) rotate(${dr * sp}deg)`, clipPath: clip }}>
      <div style={{ width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #ffd57a 0%, #f7a21b 45%, #b5650a 100%)", boxShadow: "inset 0 0 0 22px rgba(255,255,255,.18), inset 0 -20px 60px rgba(0,0,0,.35), 0 40px 120px rgba(247,162,27,.35)", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotateY(${rot % 360}deg)` }}>
        <span style={{ fontFamily: F, fontWeight: 900, fontSize: 380, color: "#fff7e6", textShadow: "0 8px 0 rgba(140,70,0,.5)" }}>{a.symbol || "₿"}</span>
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <div style={{ position: "absolute", left: 160, top: 340, width: 760, height: 760, borderRadius: "50%", border: `3px dashed ${acc}`, opacity: 0.5, transform: `rotate(${t * 20}deg)` }} />
      {face("polygon(0 0, 55% 0, 45% 100%, 0 100%)", -90, -12, 40)}
      {face("polygon(55% 0, 100% 0, 100% 100%, 45% 100%)", 90, 14, 110)}
      {sp > 0 && a.split !== false && a.badge && <div style={{ position: "absolute", left: 0, right: 0, top: 1080, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 60, color: acc, opacity: sp }}>{a.badge}</div>}
    </AbsoluteFill>
  );
};

const Counter: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const f = useCurrentFrame(); const { fps } = useVideoConfig(); const acc = React.useContext(ACC);
  const p = interpolate(t, [a.delay ?? 0.1, (a.delay ?? 0.1) + (a.dur ?? 1.1)], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = a.from + (a.to - a.from) * p; const k = enter(f, fps);
  const col = a.color || acc;
  const size = a.size || Math.min(250, 1500 / Math.max(4, fmtNum(a.to, a).length * 0.62));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: -280 }}>
      <div style={{ fontFamily: F, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: "rgba(255,255,255,.65)", marginBottom: 10, opacity: k }}>{a.label}</div>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: size, letterSpacing: "-0.05em", color: col, transform: `scale(${0.6 + 0.4 * k})`, textShadow: `0 0 80px ${col}88, 0 10px 0 rgba(0,0,0,.4)` }}>{fmtNum(v, a)}</div>
      {a.sub && <div style={{ fontFamily: F, fontWeight: 700, fontSize: 44, color: "#fff", opacity: interpolate(t, [0.6, 1], [0, 1], clamp), marginTop: 6 }}>{a.sub}</div>}
    </AbsoluteFill>
  );
};

const Chart: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const acc = React.useContext(ACC);
  const pts: number[] = a.pts; const W = 900, H = 640, X0 = 90, Y0 = 380;
  const mn = Math.min(...pts), mx = Math.max(...pts);
  const P = pts.map((v, i) => [X0 + (i / (pts.length - 1)) * W, Y0 + H - ((v - mn) / (mx - mn || 1)) * H * 0.86 - H * 0.07]);
  const p = interpolate(t, [0.15, (a.dur ?? 1.6) + 0.15], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const n = (P.length - 1) * p; const i0 = Math.floor(n); const fr = n - i0;
  const tip = i0 >= P.length - 1 ? P[P.length - 1] : [P[i0][0] + (P[i0 + 1][0] - P[i0][0]) * fr, P[i0][1] + (P[i0 + 1][1] - P[i0][1]) * fr];
  const shown = [...P.slice(0, i0 + 1), tip];
  const d = shown.map((q, i) => `${i ? "L" : "M"}${q[0]},${q[1]}`).join(" ");
  const area = d + ` L${tip[0]},${Y0 + H} L${X0},${Y0 + H} Z`;
  const col = a.color || acc;
  const idx = Math.min(pts.length - 1, Math.round(n));
  const val = pts[idx];
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={col} stopOpacity="0.45" /><stop offset="1" stopColor={col} stopOpacity="0" /></linearGradient></defs>
        {[0, 1, 2, 3, 4].map((g) => <line key={g} x1={X0} x2={X0 + W} y1={Y0 + (H / 4) * g} y2={Y0 + (H / 4) * g} stroke="rgba(255,255,255,.08)" strokeWidth={2} />)}
        <path d={area} fill="url(#ga)" />
        <path d={d} fill="none" stroke={col} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${col})` }} />
        <circle cx={tip[0]} cy={tip[1]} r={16} fill="#fff" />
        <circle cx={tip[0]} cy={tip[1]} r={16 + (t * 40) % 30} fill="none" stroke={col} strokeWidth={4} opacity={1 - ((t * 40) % 30) / 30} />
      </svg>
      <div style={{ position: "absolute", left: Math.min(tip[0] - 120, 760), top: tip[1] - 120, background: col, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 48, padding: "8px 18px", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,.5)" }}>{fmtNum(val, a)}</div>
      <div style={{ position: "absolute", left: X0, top: Y0 - 70, fontFamily: F, fontWeight: 800, fontSize: 34, letterSpacing: "0.12em", color: "rgba(255,255,255,.7)" }}>{a.label}</div>
      <div style={{ position: "absolute", left: X0, top: Y0 + H + 18, right: 1080 - X0 - W, display: "flex", justifyContent: "space-between", fontFamily: F, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,.5)" }}><span>{a.x0}</span><span>{a.x1}</span></div>
    </AbsoluteFill>
  );
};

const Bars: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const acc = React.useContext(ACC);
  const items: any[] = a.items; const mx = Math.max(...items.map((x) => Math.abs(x.value)));
  const base = 1040, H = 560, bw = 230, gap = 120, x0 = 540 - (items.length * bw + (items.length - 1) * gap) / 2;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 80, right: 80, top: base, height: 3, background: "rgba(255,255,255,.35)" }} />
      {items.map((it, i) => {
        const p = interpolate(t, [0.2 + i * 0.5, 0.9 + i * 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
        const h = (Math.abs(it.value) / mx) * H * p; const neg = it.value < 0; const col = it.color || (i === items.length - 1 ? acc : "#e8ecf3");
        return (
          <React.Fragment key={i}>
            <div style={{ position: "absolute", left: x0 + i * (bw + gap), width: bw, top: neg ? base : base - h, height: Math.max(h, neg ? 0 : 6), background: col, borderRadius: neg ? "0 0 14px 14px" : "14px 14px 0 0", boxShadow: `0 0 50px ${col}55` }} />
            <div style={{ position: "absolute", left: x0 + i * (bw + gap) - 40, width: bw + 80, top: neg ? base - 92 : base - h - 92, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 64, color: col, opacity: Math.min(1, p) }}>{it.display}</div>
            <div style={{ position: "absolute", left: x0 + i * (bw + gap) - 40, width: bw + 80, top: base + (neg ? h + 96 : 22), textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 32, letterSpacing: "0.1em", color: "rgba(255,255,255,.7)" }}>{it.label}</div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const Alert: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const f = useCurrentFrame(); const { fps } = useVideoConfig(); const acc = React.useContext(ACC);
  const k = enter(f, fps); const stamp = spring({ frame: f - Math.round((a.stampAt ?? 1.0) * fps), fps, config: { damping: 9, stiffness: 200 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 160, top: 470, width: 760, height: 460, background: "linear-gradient(160deg, #1a2030, #0c1018)", border: "2px solid rgba(255,255,255,.14)", borderRadius: 28, boxShadow: `0 40px 120px rgba(0,0,0,.6), 0 0 0 1px ${acc}33`, transform: `translateY(${(1 - k) * 200}px) rotate(${(1 - k) * -6}deg)`, opacity: k, overflow: "hidden", fontFamily: F }}>
        <div style={{ height: 90, background: acc, display: "flex", alignItems: "center", padding: "0 34px", gap: 18, color: "#fff", fontWeight: 900, fontSize: 38, letterSpacing: "0.08em" }}>
          <span style={{ fontSize: 46 }}>⚠</span>{a.title}
        </div>
        <div style={{ padding: "30px 36px", color: "#fff" }}>
          {(a.lines || []).map((l: string, i: number) => (
            <div key={i} style={{ fontSize: i ? 34 : 44, fontWeight: i ? 600 : 800, lineHeight: 1.25, marginBottom: 14, opacity: interpolate(t, [0.3 + i * 0.25, 0.6 + i * 0.25], [0, 1], clamp), color: i ? "rgba(255,255,255,.75)" : "#fff" }}>{l}</div>
          ))}
        </div>
        <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${(t * 60) % 160 - 40}%, rgba(255,255,255,.08) ${(t * 60) % 160 - 30}%, transparent ${(t * 60) % 160 - 20}%)` }} />
      </div>
      {a.stamp && <div style={{ position: "absolute", left: 290, top: 900, width: 500, textAlign: "center", border: `8px solid ${acc}`, color: acc, fontFamily: F, fontWeight: 900, fontSize: 72, letterSpacing: "0.08em", padding: "6px 0", borderRadius: 14, transform: `rotate(-8deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.5), background: "rgba(0,0,0,.55)" }}>{a.stamp}</div>}
    </AbsoluteFill>
  );
};

const Lock: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const acc = React.useContext(ACC); const f = useCurrentFrame();
  const crack = interpolate(t, [a.at ?? 0.9, (a.at ?? 0.9) + 0.25], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {Array.from({ length: 18 }).map((_, c) => (
        <div key={c} style={{ position: "absolute", left: 30 + c * 58, top: 300 + ((t * (120 + random(c) * 160) + random(c + 9) * 900) % 900), fontFamily: "monospace", fontSize: 30, lineHeight: 1.1, color: "#21d07a", opacity: 0.22, whiteSpace: "pre" }}>
          {Array.from({ length: 10 }).map((__, r) => "01ABCDEF9#$"[Math.floor(random(c * 31 + r + Math.floor(f / 4)) * 11)]).join("\n")}
        </div>
      ))}
      <div style={{ position: "absolute", left: 350, top: 430, width: 380, height: 520, transform: `rotate(${crack * -4}deg) translateX(${Math.sin(t * 60) * 6 * crack}px)` }}>
        <div style={{ position: "absolute", left: 60, top: 0, width: 260, height: 270, border: "44px solid #cfd6e2", borderBottom: "none", borderRadius: "130px 130px 0 0", transform: `translateY(${-40 * crack}px) rotate(${14 * crack}deg)`, transformOrigin: "100% 100%" }} />
        <div style={{ position: "absolute", left: 0, top: 230, width: 380, height: 290, borderRadius: 34, background: `linear-gradient(160deg, ${acc}, #7a0c14)`, boxShadow: `0 30px 90px ${acc}66` }} />
        <div style={{ position: "absolute", left: 165, top: 320, width: 50, height: 110, borderRadius: 25, background: "#0b0d12" }} />
        <svg width={380} height={520} style={{ position: "absolute", left: 0, top: 0, opacity: crack }}><path d="M190 230 L170 300 L215 340 L180 420 L205 520" stroke="#0b0d12" strokeWidth={10} fill="none" /></svg>
      </div>
    </AbsoluteFill>
  );
};

const Shield: React.FC<{ a: any }> = ({ a }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const k = enter(f, fps, 4); const t = useT();
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 320, top: 420, width: 440, height: 520, transform: `scale(${0.5 + 0.5 * k})`, opacity: k }}>
        <svg viewBox="0 0 100 118" width={440} height={520}><path d="M50 2 L95 18 L95 55 C95 85 72 106 50 116 C28 106 5 85 5 55 L5 18 Z" fill="#14324a" stroke="#4fc3ff" strokeWidth={3} /><path d="M30 60 L45 74 L72 44" stroke="#4fc3ff" strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={80} strokeDashoffset={80 - 80 * interpolate(t, [0.4, 0.9], [0, 1], clamp)} /></svg>
      </div>
      <div style={{ position: "absolute", top: 980, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 36, letterSpacing: "0.14em", color: "#4fc3ff", opacity: k }}>{a.label}</div>
    </AbsoluteFill>
  );
};

const Crowd: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const acc = React.useContext(ACC);
  const out: any[] = []; let i = 0;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) {
    const leave = random(i * 7.7) < 0.22; const st = 0.6 + random(i) * 1.2;
    const dx = leave ? interpolate(t, [st, st + 0.7], [0, 900], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
    out.push(<div key={i} style={{ position: "absolute", left: 170 + c * 100 + dx, top: 400 + r * 90, width: 56, height: 72 }}>
      <div style={{ width: 30, height: 30, borderRadius: 15, margin: "0 auto", background: leave ? acc : "#cfd6e2" }} />
      <div style={{ width: 56, height: 38, borderRadius: "28px 28px 6px 6px", marginTop: 4, background: leave ? acc : "#cfd6e2" }} />
    </div>); i++;
  }
  return <AbsoluteFill>{out}<div style={{ position: "absolute", top: 1060, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 40, color: acc }}>{a.label}</div></AbsoluteFill>;
};

const Calendar: React.FC<{ a: any }> = ({ a }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const acc = React.useContext(ACC); const k = enter(f, fps);
  const flip = interpolate(f, [6, 18], [90, 0], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ perspective: 1600 }}>
      <div style={{ position: "absolute", left: 280, top: 420, width: 520, height: 580, borderRadius: 36, background: "#f3f5f9", overflow: "hidden", boxShadow: `0 50px 120px rgba(0,0,0,.6), 0 0 80px ${acc}44`, transform: `scale(${0.7 + 0.3 * k}) rotate(-3deg)`, fontFamily: F, textAlign: "center" }}>
        <div style={{ height: 150, background: acc, color: "#fff", fontWeight: 900, fontSize: 64, lineHeight: "150px", letterSpacing: "0.1em" }}>{a.top}</div>
        <div style={{ fontWeight: 900, fontSize: 340, lineHeight: "420px", color: "#0b0d12", letterSpacing: "-0.05em", transform: `rotateX(${flip}deg)`, transformOrigin: "50% 0" }}>{a.day}</div>
      </div>
      <div style={{ position: "absolute", top: 1050, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 40, letterSpacing: "0.12em", color: "rgba(255,255,255,.8)" }}>{a.label}</div>
    </AbsoluteFill>
  );
};

const Gauge: React.FC<{ a: any }> = ({ a }) => {
  const t = useT(); const acc = React.useContext(ACC);
  const pn = interpolate(t, [0.3, 1.4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const pv = interpolate(t, [0.3, 1.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = a.from + (a.to - a.from) * pv;
  const ang = -120 + ((a.from + (a.to - a.from) * pn - a.min) / (a.max - a.min)) * 240;
  const cx = 540, cy = 820, R = 360;
  const arc = (a0: number, a1: number) => { const r = (dd: number) => ((dd - 90) * Math.PI) / 180; return `M${cx + R * Math.cos(r(a0))},${cy + R * Math.sin(r(a0))} A${R},${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${cx + R * Math.cos(r(a1))},${cy + R * Math.sin(r(a1))}`; };
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d={arc(-120, 120)} stroke="rgba(255,255,255,.12)" strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d={arc(-120, ang)} stroke={acc} strokeWidth={46} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 20px ${acc})` }} />
        <line x1={cx} y1={cy} x2={cx + (R - 70) * Math.cos(((ang - 90) * Math.PI) / 180)} y2={cy + (R - 70) * Math.sin(((ang - 90) * Math.PI) / 180)} stroke="#fff" strokeWidth={12} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={30} fill="#fff" />
      </svg>
      <div style={{ position: "absolute", top: cy + 70, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 900, fontSize: 150, color: "#fff", letterSpacing: "-0.04em" }}>{v.toFixed(2)}%</div>
      <div style={{ position: "absolute", top: cy - 520, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 800, fontSize: 36, letterSpacing: "0.14em", color: "rgba(255,255,255,.7)" }}>{a.label}</div>
    </AbsoluteFill>
  );
};

const Cards: React.FC<{ a: any }> = ({ a }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const acc = React.useContext(ACC); const t = useT();
  return (
    <AbsoluteFill>
      {(a.items as any[]).map((it, i) => {
        const k = spring({ frame: f - Math.round((it.at ?? i * 0.5) * fps), fps, config: { damping: 12, stiffness: 160 } });
        return (
          <div key={i} style={{ position: "absolute", left: 120, right: 120, top: 400 + i * 220, height: 180, borderRadius: 28, background: "linear-gradient(120deg, #1b2232, #0f131c)", border: "2px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", padding: "0 40px", gap: 34, fontFamily: F, transform: `translateX(${(1 - k) * (i % 2 ? 900 : -900)}px)`, boxShadow: "0 20px 60px rgba(0,0,0,.5)" }}>
            <div style={{ fontSize: 90 }}>{it.icon}</div>
            <div style={{ flex: 1, color: "#fff", fontWeight: 800, fontSize: 56 }}>{it.label}</div>
            <div style={{ color: acc, fontWeight: 900, fontSize: 80, transform: `translateY(${Math.sin(t * 6 + i) * 6}px)` }}>{it.arrow || "▲"}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Question: React.FC<{ a: any }> = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const acc = React.useContext(ACC); const k = spring({ frame: f, fps, config: { damping: 7, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 420 }}>
      <div style={{ width: 500, height: 500, borderRadius: "50%", background: acc, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k}) rotate(${(1 - k) * 90}deg)`, boxShadow: `0 0 120px ${acc}88`, fontFamily: F, fontWeight: 900, fontSize: 380, color: "#fff" }}>?</div>
    </AbsoluteFill>
  );
};

const Media: React.FC<{ a: any }> = ({ a }) => {
  const t = useT();
  const st: React.CSSProperties = { position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + t * 0.03}) translateY(${-t * 6}px)` };
  return (
    <AbsoluteFill style={{ top: 300, height: 900, overflow: "hidden", maskImage: "linear-gradient(transparent, #000 12%, #000 80%, transparent)" }}>
      {a.kind === "video" ? <OffthreadVideo src={staticFile(a.src)} muted style={st} /> : <Img src={staticFile(a.src)} style={st} />}
      {a.credit && <div style={{ position: "absolute", right: 140, bottom: 120, fontFamily: F, fontSize: 22, color: "rgba(255,255,255,.6)" }}>{a.credit}</div>}
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ a: any }> = ({ a }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const acc = React.useContext(ACC); const t = useT();
  const k = enter(f, fps, 6); const click = interpolate(t, [1.0, 1.15, 1.3], [1, 0.9, 1], clamp); const done = t > 1.15;
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 520 }}>
      <div style={{ fontFamily: F, fontWeight: 900, fontSize: 64, color: "#fff", opacity: k, textAlign: "center", lineHeight: 1.1 }}>{a.line || "Money news in 30 seconds."}</div>
      <div style={{ marginTop: 50, padding: "28px 64px", borderRadius: 60, background: done ? "#2b2f38" : acc, color: "#fff", fontFamily: F, fontWeight: 900, fontSize: 56, transform: `scale(${(0.6 + 0.4 * k) * click})`, letterSpacing: "0.04em" }}>{done ? "✓ SUBSCRIBED" : "SUBSCRIBE"}</div>
    </AbsoluteFill>
  );
};

const VIS: Record<string, React.FC<{ a: any }>> = { coin: Coin, counter: Counter, chart: Chart, bars: Bars, alert: Alert, lock: Lock, shield: Shield, crowd: Crowd, calendar: Calendar, gauge: Gauge, cards: Cards, question: Question, none: () => null, media: Media, outro: Outro };

/* ---------------- scene wrapper ---------------- */
const SceneView: React.FC<{ sc: Scene; first?: boolean }> = ({ sc, first }) => {
  const f0 = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f0 / fps; const f = first ? 99 : f0;
  const V = VIS[sc.visual] || Counter;
  const inK = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: ease });
  const push = 1 + t * 0.012;
  let shake = 0; (sc.hits || []).forEach((h) => { const d = t - h; if (d >= 0 && d < 0.25) shake += Math.sin(d * 90) * 18 * (1 - d / 0.25); });
  const flash = interpolate(f, [0, 3], [0.35, 0], clamp);
  const story = React.useContext(STORY); const dim = story ? Math.min(sc.bgDim ?? 0.3, 0.42) : (sc.bgDim ?? 0.55);
  return (
    <AbsoluteFill>
      {sc.bg && <AbsoluteFill style={{ transform: `scale(${1.12 - 0.06 * inK + t * 0.015})` }}>
        <OffthreadVideo src={staticFile(`broll/${sc.bg}.mp4`)} muted startFrom={Math.round((sc.bgFrom ?? 0) * fps)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
        <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,7,13,${dim + 0.25}) 0%, rgba(5,7,13,${dim}) 35%, rgba(5,7,13,${dim + 0.3}) 70%, rgba(5,7,13,.95) 100%)` }} />
      </AbsoluteFill>}
      <AbsoluteFill style={{ transform: `translate(${shake}px, ${shake * 0.4}px) scale(${(1.18 - 0.18 * inK) * push})`, filter: inK < 1 ? `blur(${(1 - inK) * 14}px)` : undefined, opacity: Math.min(1, inK * 1.6) }}>
        <V a={sc.args || {}} />
      </AbsoluteFill>
      <Captions sc={sc} first={first} />
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};

const Late: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useT(); return <AbsoluteFill style={{ opacity: interpolate(t, [1.3, 1.8], [0, 1], clamp) }}>{children}</AbsoluteFill>;
};
const StoryChrome: React.FC<{ kicker: string; total: number }> = ({ kicker, total }) => {
  const t = useT();
  return (<>
    <div style={{ position: "absolute", bottom: 0, left: 0, height: 8, width: `${Math.min(1, t / total) * 100}%`, background: "#ffd166" }} />
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, textAlign: "center", fontFamily: F, fontWeight: 700, fontSize: 28, letterSpacing: "0.32em", color: "rgba(255,255,255,.7)", textShadow: "0 2px 12px rgba(0,0,0,.8)" }}>{kicker}</div>
  </>);
};
export const News: React.FC<NewsProps> = (p) => {
  const { fps } = useVideoConfig();
  return (
    <ACC.Provider value={p.accent}><STORY.Provider value={!!p.story}>
      <AbsoluteFill style={{ background: "#05070d" }}>
        <FontFace />
        <Background />
        {p.scenes.map((sc, i) => (
          <Sequence key={i} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.len * fps) + (i === p.scenes.length - 1 ? 30 : 0)}>
            <SceneView sc={sc} first={i === 0} />
          </Sequence>
        ))}
        {p.story ? <StoryChrome kicker={p.kicker} total={p.total} /> : <Late><Header kicker={p.kicker} date={p.date} total={p.total} />
        <Ticker items={p.ticker} /></Late>}
        {!p.story && p.source && <Late><div style={{ position: "absolute", left: 56, top: 1170, fontFamily: F, fontWeight: 700, fontSize: 24, letterSpacing: "0.08em", color: "rgba(255,255,255,.45)" }}>SOURCE: {p.source}</div></Late>}
        <Grain />
      </AbsoluteFill>
    </STORY.Provider></ACC.Provider>
  );
};
