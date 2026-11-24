import React from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ease } from "../../reel/kit";
import { clamp, theme } from "../../theme";

// Kinetic-type showcase reel, 36 s, 9:16. Narrated (public/audio/showcase/
// v1–v8.wav), every word set on screen as it's spoken, so the type doubles as
// the subtitles. Six demos scroll in a floating browser window:
//   0–345     "Watch what happens when I scroll these pages." then one cut per
//             site as it's named (Maya, Dental Defenders, Riel Build, Ginco,
//             Bridge, Infotouch)
//   345–450   "Each one with motion, depth and interaction": a cover-flow of
//             all of them still scrolling
//   450–537   light beat: "…started as a FREE DEMO"
//   537–648   the demo card is sent; the owner replies "love it"
//   648–810   two marquee rows of our other demos, by kind of business
//   810–852   "At eSolutify" logo pill
//   852–990   checklist: see it, love it, go live
//   990–1092  end card: logo, "Get your free demo" button, guarantee line
// Music: scripts/gen_story_music.py kinetic (lift 11.5 s, hush 15–18 s, end 33 s).

export const SHOWCASE_REEL_DURATION = 1092;
const FPS = 30;
const f = (s: number) => Math.round(s * FPS);

// VO placement (s) and each line's words (s, from the line's start; Whisper,
// onsets checked against the waveform)
const VO = [0.3, 2.6, 11.5, 15.0, 18.0, 20.7, 25.72, 33.1];
type W = { t: number; w: string; hi?: boolean; pill?: boolean };
type Line = { size: number; weight?: number; words: W[] };
type Card = { from: number; to: number; top: number; lines: Line[]; dark?: boolean };

const at = (line: number, t: number) => f(VO[line] + t);
const ws = (line: number, spec: [number, string, ("hi" | "pill")?][]): W[] =>
  spec.map(([t, w, k]) => ({ t: at(line, t), w, hi: k === "hi", pill: k === "pill" }));

// scene bounds (frames)
const S_CAROUSEL = 345;
const S_LIGHT = 450;
const S_CARD = 537;
const S_MARQUEE = 648;
const S_LOGO = 810;
const S_CHECK = 852;
const S_END = 990;

// site cuts in the browser window: [from frame, recording, first frame used, url]
const SITES: [number, string, number, string][] = [
  [0, "stories/maya/desktop-scroll.mp4", 40, "esolutify.com/demo/maya"],
  [at(1, 1.83), "stories/ddnew/desktop-scroll.mp4", 20, "esolutify.com/demo/dentaldefenders"],
  [at(1, 3.18), "stories/rielbuildca/desktop-scroll.mp4", 68, "rielbuild.ca"],
  [at(1, 4.59), "stories/gincoaluminium/desktop-scroll.mp4", 38, "esolutify.com/demo/gincoaluminium"],
  [at(1, 6.05), "stories/bridge/desktop-scroll.mp4", 10, "esolutify.com/demo/bridge"],
  [at(1, 7.53), "stories/infotouch/desktop-film.mp4", 100, "esolutify.com/demo/infotouch"],
];

const T1 = 300; // copy block top in the dark scenes
const RAW: Card[] = [
  {
    from: 0,
    to: SITES[1][0] - 12,
    top: T1,
    lines: [
      { size: 46, weight: 700, words: ws(0, [[0.25, "WATCH"], [0.4, "WHAT"], [0.62, "HAPPENS"]]) },
      { size: 100, words: ws(0, [[0.96, "WHEN"], [1.16, "I"], [1.28, "SCROLL", "hi"]]) },
      { size: 100, words: ws(0, [[1.52, "THESE"], [1.76, "PAGES."]]) },
    ],
  },
  // the restaurant line shares the window with the opener, so it takes over
  // once "pages" has landed
  ...(
    [
      [0.43, "AN", "INDIAN", 0.54, "RESTAURANT,", 0.8],
      [1.83, "A", "KIDS'", 1.94, "DENTIST,", 2.28],
      [3.18, "A", "HOME", 3.3, "RENOVATOR,", 3.54],
      [4.59, "AN", "ALUMINIUM", 4.7, "MAKER,", 4.98],
      [6.05, "A", "MACHINERY", 6.14, "BROKER,", 6.56],
      [7.53, "A", "TECH", 7.64, "COMPANY.", 7.8],
    ] as [number, string, string, number, string, number][]
  ).map(([t0, a, b, tb, c, tc], i, all): Card => ({
    from: at(1, t0) - 2,
    to: i < all.length - 1 ? at(1, all[i + 1][0]) - 2 : S_CAROUSEL - 4,
    top: T1 + 40,
    lines: [
      { size: 100, words: ws(1, [[t0, a], [tb, b, "hi"]]) },
      { size: 100, words: ws(1, [[tc, c, "hi"]]) },
    ],
  })),
  {
    from: at(2, 0.47) - 2,
    to: at(2, 1.76) - 2,
    top: T1,
    lines: [
      { size: 84, words: ws(2, [[0.47, "EACH"], [0.58, "ONE"], [0.82, "WITH"]]) },
      { size: 120, words: ws(2, [[0.96, "MOTION,", "hi"]]) },
    ],
  },
  {
    from: at(2, 1.76) - 2,
    to: S_LIGHT - 6,
    top: T1,
    lines: [
      { size: 120, words: ws(2, [[1.76, "DEPTH", "hi"]]) },
      { size: 84, words: ws(2, [[2.54, "AND"], [2.6, "INTERACTION.", "hi"]]) },
    ],
  },
  {
    from: S_LIGHT,
    to: S_CARD - 6,
    top: 700,
    dark: true,
    lines: [
      { size: 46, weight: 700, words: ws(3, [[0.48, "AND"], [0.6, "EVERY"], [0.86, "ONE"], [1.08, "OF"], [1.18, "THEM"]]) },
      { size: 104, words: ws(3, [[1.32, "STARTED"], [1.62, "AS"], [1.92, "A"]]) },
      { size: 116, words: ws(3, [[2.04, "FREE DEMO", "pill"]]) },
    ],
  },
  {
    from: at(4, 0.46) - 2,
    to: at(4, 2.07) - 4,
    top: 1250,
    lines: [
      { size: 84, words: ws(4, [[0.46, "WE"], [0.62, "BUILD"], [0.82, "IT"], [0.94, "FIRST.", "hi"]]) },
    ],
  },
  {
    from: at(4, 2.07) - 2,
    to: S_MARQUEE - 6,
    top: 1250,
    lines: [
      { size: 70, words: ws(4, [[2.07, "THE"], [2.2, "OWNER"], [2.34, "ONLY"], [2.62, "PAYS"]]) },
      { size: 70, words: ws(4, [[2.92, "IF"], [3.18, "THEY"], [3.3, "LOVE", "hi"], [3.5, "IT.", "hi"]]) },
    ],
  },
  {
    from: at(5, 1.32) - 2,
    to: at(5, 4.56) - 4,
    top: 790,
    lines: [
      { size: 54, weight: 800, words: ws(5, [[1.32, "IT'S"], [1.54, "THE"], [1.66, "KIND"], [1.86, "OF"], [2.02, "WEBSITE"]]) },
      { size: 96, words: ws(5, [[2.36, "EVERY"], [2.8, "BUSINESS"]]) },
      { size: 66, words: ws(5, [[3.16, "IN"], [3.4, "YOUR"], [3.52, "TOWN"], [3.78, "NEEDS.", "hi"]]) },
    ],
  },
  {
    from: at(5, 4.56) - 2,
    to: S_LOGO - 6,
    top: 800,
    lines: [
      { size: 100, words: ws(5, [[4.56, "AND"], [4.9, "ALMOST"]]) },
      { size: 100, words: ws(5, [[5.32, "NONE", "pill"], [5.58, "HAVE"], [5.94, "ONE."]]) },
    ],
  },
  {
    from: at(6, 2.76) - 2,
    to: at(6, 4.54) - 4,
    top: T1 + 40,
    lines: [
      { size: 108, words: ws(6, [[2.76, "YOUR"], [2.94, "DEMO", "hi"]]) },
      { size: 108, words: ws(6, [[3.3, "COMES"], [3.6, "FIRST."]]) },
    ],
  },
  {
    from: at(6, 4.54) - 2,
    to: S_END,
    top: T1,
    lines: [
      { size: 56, weight: 700, words: ws(6, [[4.54, "JUST"]]) },
      { size: 96, words: ws(6, [[4.7, "SEE"], [5.0, "IT,"], [5.5, "LOVE"], [5.72, "IT,"]]) },
      { size: 96, words: ws(6, [[6.28, "AND"], [6.38, "GO"], [6.54, "LIVE.", "hi"]]) },
    ],
  },
  {
    from: at(7, 0.01) - 2,
    to: SHOWCASE_REEL_DURATION + 10,
    top: 470,
    lines: [{ size: 60, words: ws(7, [[0.01, "TAP"], [0.52, "THE"], [0.76, "LINK", "hi"]]) }],
  },
];

// each card clears before the next one starts writing
const CARDS: Card[] = RAW.map((c, i) => ({
  ...c,
  to: i < RAW.length - 1 ? Math.min(c.to, RAW[i + 1].from - 5) : c.to,
}));

// ------------------------------------------------------------------ palette
const BG = "#0A0910";
const PINK = "#F6A8DD";
const LILAC = "#B593FF";
const GRAD = `linear-gradient(95deg, ${PINK} 0%, ${LILAC} 100%)`;
const PILL = "linear-gradient(95deg, #EE5FB4 0%, #A777FF 100%)";
const FONT = theme.fonts.archivo;

// ------------------------------------------------------------------- pieces
const Word: React.FC<{ w: W; size: number; dark?: boolean }> = ({ w, size, dark }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, w.t - 2, w.t + 7, theme.ease.out);
  if (frame < w.t - 2) return <span style={{ opacity: 0 }}>{w.w}</span>;
  const style: React.CSSProperties = {
    display: "inline-block",
    opacity: p,
    filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined,
    translate: `0px ${(1 - p) * 18}px`,
    scale: String(1 + (1 - p) * 0.06),
  };
  if (w.pill) {
    return (
      <span
        style={{
          ...style,
          padding: `${size * 0.04}px ${size * 0.18}px ${size * 0.02}px`,
          borderRadius: size * 0.16,
          background: PILL,
          color: "#fff",
          boxShadow: "0 18px 50px -14px rgba(200,90,220,0.7)",
        }}
      >
        {w.w}
      </span>
    );
  }
  if (w.hi) {
    return (
      <span
        style={{
          ...style,
          backgroundImage: GRAD,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          textShadow: dark ? undefined : "0 0 40px rgba(190,140,255,0.35)",
        }}
      >
        {w.w}
      </span>
    );
  }
  return <span style={{ ...style, color: dark ? "#16121F" : "#fff" }}>{w.w}</span>;
};

const Copy: React.FC<{ card: Card }> = ({ card }) => {
  const frame = useCurrentFrame();
  if (frame < card.from || frame >= card.to + 6) return null;
  const out = ease(frame, card.to, card.to + 6, theme.ease.in);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        right: 40,
        top: card.top,
        textAlign: "center",
        fontFamily: FONT,
        textTransform: "uppercase",
        opacity: 1 - out,
        filter: out > 0 ? `blur(${out * 16}px)` : undefined,
        translate: `0px ${-20 * out}px`,
      }}
    >
      {card.lines.map((l, i) => (
        <div
          key={i}
          style={{
            fontSize: l.size,
            fontWeight: l.weight ?? 800,
            lineHeight: 1.04,
            letterSpacing: "-0.015em",
            marginTop: i ? l.size * 0.06 : 0,
            display: "flex",
            justifyContent: "center",
            gap: `0 ${l.size * 0.24}px`,
            flexWrap: "wrap",
          }}
        >
          {l.words.map((w, j) => (
            <Word key={j} w={w} size={l.size} dark={card.dark} />
          ))}
        </div>
      ))}
    </div>
  );
};

const Backdrop: React.FC<{ light?: boolean }> = ({ light }) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 70) * 40;
  return light ? (
    <AbsoluteFill style={{ background: "#EDECF1" }} />
  ) : (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 900px 700px at ${50 + drift / 20}% ${80 + drift / 30}%, rgba(98,54,190,0.55), rgba(40,22,90,0.25) 45%, transparent 75%), radial-gradient(ellipse 700px 500px at 50% 0%, rgba(60,40,110,0.25), transparent 70%), ${BG}`,
      }}
    />
  );
};

// the recorder's HUD: corner brackets, REC, the url and a running timecode
const Hud: React.FC<{ light?: boolean }> = ({ light }) => {
  const frame = useCurrentFrame();
  const c = light ? "rgba(20,16,30,0.35)" : "rgba(255,255,255,0.32)";
  const s = Math.floor(frame / FPS);
  const tc = `00:${String(s).padStart(2, "0")}:${String(frame % FPS).padStart(2, "0")}`;
  const corner = (x: "left" | "right", y: "top" | "bottom"): React.CSSProperties => ({
    position: "absolute",
    [x]: 30,
    [y]: 30,
    width: 34,
    height: 34,
    [`border${y === "top" ? "Top" : "Bottom"}`]: `2px solid ${c}`,
    [`border${x === "left" ? "Left" : "Right"}`]: `2px solid ${c}`,
  });
  const mono: React.CSSProperties = {
    position: "absolute",
    fontFamily: theme.fonts.mono,
    fontSize: 19,
    letterSpacing: "0.16em",
    color: c,
    textTransform: "uppercase",
  };
  return (
    <AbsoluteFill>
      <div style={corner("left", "top")} />
      <div style={corner("right", "top")} />
      <div style={corner("left", "bottom")} />
      <div style={corner("right", "bottom")} />
      <div style={{ ...mono, right: 84, top: 64 }}>
        <span style={{ color: "#FF4D6A", opacity: frame % 30 < 18 ? 1 : 0.25 }}>●</span> REC
        &nbsp;&nbsp; PREVIEW
      </div>
      <div style={{ ...mono, left: 84, bottom: 64 }}>esolutify.com</div>
      <div style={{ ...mono, right: 84, bottom: 64 }}>{tc} · 1080 × 1920 · 30 FPS</div>
    </AbsoluteFill>
  );
};

const Chrome: React.FC<{ url: string; h?: number }> = ({ url, h = 46 }) => (
  <div
    style={{
      height: h,
      background: "#17151E",
      borderBottom: "1px solid rgba(255,255,255,0.06)",
      display: "flex",
      alignItems: "center",
      padding: `0 ${h * 0.4}px`,
      gap: h * 0.18,
      position: "relative",
    }}
  >
    {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
      <div key={c} style={{ width: h * 0.26, height: h * 0.26, borderRadius: 99, background: c, opacity: 0.85 }} />
    ))}
    <div
      style={{
        position: "absolute",
        left: "50%",
        translate: "-50% 0",
        top: h * 0.2,
        height: h * 0.6,
        padding: `0 ${h * 0.5}px`,
        borderRadius: 99,
        background: "rgba(255,255,255,0.07)",
        fontFamily: theme.fonts.mono,
        fontSize: h * 0.36,
        lineHeight: `${h * 0.6}px`,
        color: "rgba(255,255,255,0.62)",
        whiteSpace: "nowrap",
      }}
    >
      🔒 {url}
    </div>
  </div>
);

const Rec: React.FC<{ src: string; trim: number; w: number }> = ({ src, trim, w }) => (
  <OffthreadVideo
    src={staticFile(src)}
    trimBefore={trim}
    muted
    style={{ width: w, height: (w * 900) / 1440, display: "block", objectFit: "cover" }}
  />
);

// the floating browser window with one cut per named site
const BrowserScene: React.FC = () => {
  const frame = useCurrentFrame();
  const W = 960;
  const inn = ease(frame, 0, 16, theme.ease.out);
  const out = ease(frame, S_CAROUSEL - 8, S_CAROUSEL + 4, theme.ease.in);
  const idx = SITES.reduce((k, [s], i) => (frame >= s ? i : k), 0);
  const [from, src, trim, url] = SITES[idx];
  const punch = idx === 0 ? 0 : 0.035 * (1 - ease(frame, from, from + 9));
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - out) }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 760,
          width: W,
          borderRadius: 22,
          overflow: "hidden",
          boxShadow: "0 50px 120px -30px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.08), 0 0 140px -40px rgba(150,100,255,0.45)",
          translate: `0px ${(1 - inn) * 90 + out * 40}px`,
          scale: String(1 - out * 0.12 + punch),
          filter: inn < 1 ? `blur(${(1 - inn) * 10}px)` : undefined,
        }}
      >
        <Chrome url={url} />
        <div style={{ position: "relative", height: (W * 900) / 1440, overflow: "hidden", background: "#000" }}>
          <Sequence from={from} layout="none" key={idx}>
            <Rec src={src} trim={trim} w={W} />
          </Sequence>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// cover-flow of every site, still scrolling
const FLOW: [string, number, string][] = [
  ["stories/infotouch/desktop-film.mp4", 160, "esolutify.com/demo/infotouch"],
  ["stories/maya/desktop-scroll.mp4", 130, "esolutify.com/demo/maya"],
  ["stories/ddnew/desktop-scroll.mp4", 60, "esolutify.com/demo/dentaldefenders"],
  ["stories/rielbuildca/desktop-scroll.mp4", 20, "rielbuild.ca"],
  ["stories/gincoaluminium/desktop-scroll.mp4", 70, "esolutify.com/demo/gincoaluminium"],
  ["stories/bridge/desktop-scroll.mp4", 60, "esolutify.com/demo/bridge"],
  ["stories/downtowndentists/desktop-film-a3.mp4", 120, "esolutify.com/demo/downtowndentists"],
];
const CarouselScene: React.FC = () => {
  const frame = useCurrentFrame();
  const from = S_CAROUSEL - 6;
  const inn = ease(frame, from, from + 12);
  const c = interpolate(frame, [from, S_LIGHT], [0.4, 4.6], clamp);
  const CW = 640;
  return (
    <AbsoluteFill style={{ perspective: 1700, opacity: inn }}>
      {FLOW.map(([src, trim, url], i) => {
        const d = i - c;
        if (Math.abs(d) > 2.6) return null;
        const ad = Math.abs(d);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 540 - CW / 2 + d * 560,
              top: 820,
              width: CW,
              borderRadius: 18,
              overflow: "hidden",
              zIndex: 10 - Math.round(ad * 2),
              transform: `rotateY(${Math.max(-42, Math.min(42, -d * 30))}deg) scale(${1 - Math.min(ad, 2) * 0.13})`,
              boxShadow: "0 40px 90px -30px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.08)",
              filter: `brightness(${1 - Math.min(ad, 2) * 0.22})`,
            }}
          >
            <Chrome url={url} h={34} />
            <Sequence from={from} layout="none">
              <Rec src={src} trim={trim} w={CW} />
            </Sequence>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// a cursor arrow
const Cursor: React.FC<{ x: number; y: number; press?: number }> = ({ x, y, press = 0 }) => (
  <svg
    width={46}
    height={56}
    viewBox="0 0 23 28"
    style={{ position: "absolute", left: x, top: y, scale: String(1 - press * 0.15), filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.5))" }}
  >
    <path d="M2 2 L2 23 L8 17.5 L12 26 L15.5 24.5 L11.6 16.2 L19.5 16 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

const Panel: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: 70,
      right: 70,
      top,
      borderRadius: 30,
      background: "linear-gradient(180deg, rgba(30,27,40,0.95), rgba(20,18,28,0.95))",
      boxShadow: "0 40px 90px -30px rgba(0,0,0,0.8), inset 0 0 0 1.5px rgba(255,255,255,0.07)",
      padding: 30,
      ...style,
    }}
  >
    {children}
  </div>
);

const mono = (size: number, color = "rgba(255,255,255,0.45)"): React.CSSProperties => ({
  fontFamily: theme.fonts.mono,
  fontSize: size,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color,
});

// the demo is built and sent, the owner replies
const DemoCardScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = (d: number) => {
    const t = spring({ frame: frame - S_CARD - d, fps, config: theme.spring.smooth });
    return { opacity: interpolate(t, [0, 0.5], [0, 1], clamp), translate: `0px ${(1 - t) * 50}px` };
  };
  const build = ease(frame, S_CARD + 4, at(4, 0.9), theme.ease.inOut);
  const click = at(4, 0.94) + 2;
  const sent = frame >= click;
  const press = ease(frame, click - 3, click) * (1 - ease(frame, click, click + 5));
  const cx = interpolate(frame, [S_CARD + 6, click - 4], [900, 600], { ...clamp, easing: theme.ease.inOut });
  const cy = interpolate(frame, [S_CARD + 6, click - 4], [1180, 640], { ...clamp, easing: theme.ease.inOut });
  const cursorOut = ease(frame, click + 14, click + 24);
  const typing = at(4, 2.0);
  const reply = at(4, 3.3) - 2;
  const rp = ease(frame, reply, reply + 9);
  return (
    <AbsoluteFill>
      <Panel top={300} style={pop(0)}>
        <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
          <Img
            src={staticFile("showcase/thumbs/maya.jpg")}
            style={{ width: 300, height: 188, objectFit: "cover", borderRadius: 16, boxShadow: "0 0 0 1px rgba(255,255,255,0.1)" }}
          />
          <div>
            <div style={mono(20)}>Website demo · Indian restaurant</div>
            <div style={{ fontFamily: theme.fonts.body, fontWeight: 300, fontSize: 78, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.1 }}>Maya</div>
            <div style={{ fontFamily: theme.fonts.body, fontSize: 26, color: PINK }}>✦ Built before you pay</div>
          </div>
        </div>
        <div
          style={{
            marginTop: 28,
            height: 96,
            borderRadius: 99,
            background: sent ? "#fff" : "rgba(255,255,255,0.92)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: theme.fonts.body,
            fontWeight: 600,
            fontSize: 36,
            color: "#16121F",
            scale: String(1 - press * 0.03),
            boxShadow: sent ? "0 0 60px -8px rgba(200,160,255,0.7)" : undefined,
          }}
        >
          {sent ? "✓  Demo sent to the owner" : "Send demo to the owner"}
        </div>
      </Panel>
      <Panel top={700} style={{ ...pop(6), padding: "24px 30px 30px" }}>
        <div style={{ ...mono(18), display: "flex", gap: 14 }}>
          <span style={{ color: "rgba(255,255,255,0.3)" }}>● ● ●</span> esolutify · demo build
        </div>
        <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ ...mono(22, "rgba(255,255,255,0.7)"), width: 290 }}>
            {build < 1 ? "building the demo…" : "demo ready ✓"}
          </div>
          <div style={{ flex: 1, height: 8, borderRadius: 9, background: "rgba(255,255,255,0.08)" }}>
            <div style={{ width: `${build * 100}%`, height: 8, borderRadius: 9, background: PILL }} />
          </div>
        </div>
        <div style={{ marginTop: 26, display: "flex", gap: 18, alignItems: "flex-end", opacity: ease(frame, typing, typing + 6) }}>
          <div style={{ width: 64, height: 64, borderRadius: 99, background: "linear-gradient(135deg,#F7B267,#E4572E)", fontFamily: theme.fonts.body, fontWeight: 700, fontSize: 30, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            M
          </div>
          <div
            style={{
              padding: "18px 26px",
              borderRadius: "26px 26px 26px 6px",
              background: "rgba(255,255,255,0.1)",
              fontFamily: theme.fonts.body,
              fontSize: 34,
              color: "#fff",
            }}
          >
            {frame < reply ? (
              <span style={{ letterSpacing: 6 }}>{"•••".slice(0, 1 + (Math.floor(frame / 5) % 3))}</span>
            ) : (
              <span style={{ opacity: rp }}>Love it! Let's go live 😍</span>
            )}
          </div>
        </div>
      </Panel>
      <div style={{ opacity: 1 - cursorOut }}>
        <Cursor x={cx} y={cy} press={press} />
      </div>
    </AbsoluteFill>
  );
};

// two rows of other demos, by kind of business
const ROW1: [string, string][] = [
  ["baron", "Luxury tours"],
  ["crown", "Luggage brand"],
  ["downtowndentists", "Dental clinic"],
  ["hb", "Design-build"],
  ["newpc", "Custom PCs"],
  ["pedinnails", "Nail spa"],
  ["gincoaluminium", "Façades"],
];
const ROW2: [string, string][] = [
  ["samantha", "Beauty salon"],
  ["nhfclinics", "Med aesthetics"],
  ["masera", "Family dentist"],
  ["rielbuild", "Renovations"],
  ["infotouch", "IT & R&D"],
  ["maya", "Restaurant"],
  ["bridge", "Machinery"],
];
const Row: React.FC<{ items: [string, string][]; top: number; dir: 1 | -1 }> = ({ items, top, dir }) => {
  const frame = useCurrentFrame();
  const t = frame - S_MARQUEE;
  const inn = ease(frame, S_MARQUEE, S_MARQUEE + 14);
  const CW = 420;
  const GAP = 28;
  const span = items.length * (CW + GAP);
  const x0 = dir === -1 ? -t * 3.2 : -span + 1080 + t * 3.2 - 400;
  return (
    <div style={{ position: "absolute", top, left: 0, opacity: inn, translate: `${(1 - inn) * dir * -200}px 0px` }}>
      {[...items, ...items].map(([slug, label], i) => (
        <div key={i} style={{ position: "absolute", left: x0 + i * (CW + GAP), width: CW }}>
          <Img
            src={staticFile(`showcase/thumbs/${slug}.jpg`)}
            style={{ width: CW, height: (CW * 900) / 1440, objectFit: "cover", borderRadius: 14, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.08)", display: "block" }}
          />
          <div style={{ ...mono(20, "rgba(255,255,255,0.6)"), marginTop: 14 }}>
            <span style={{ color: PINK }}>✦</span> {label}
          </div>
        </div>
      ))}
    </div>
  );
};

const LogoScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - at(6, 1.6) + 3, fps, config: theme.spring.bouncy });
  const a = ease(frame, at(6, 1.48) - 2, at(6, 1.48) + 6);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(165deg, #F7D6EA 0%, #E3C8F4 45%, #B99AF2 100%)" }}>
      <div style={{ position: "absolute", top: 700, width: "100%", textAlign: "center", fontFamily: FONT, fontWeight: 800, fontSize: 110, color: "#16121F", opacity: a, filter: `blur(${(1 - a) * 12}px)` }}>
        AT
      </div>
      <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            padding: "34px 52px",
            borderRadius: 40,
            background: "#121016",
            boxShadow: "0 40px 80px -24px rgba(60,20,90,0.6)",
            scale: String(0.7 + 0.3 * t),
            opacity: interpolate(t, [0, 0.3], [0, 1], clamp),
          }}
        >
          <Img src={staticFile("brand/logo.png")} style={{ width: 520, display: "block" }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const STEPS: [string, number][] = [
  ["See your free demo", at(6, 4.7)],
  ["Love it", at(6, 5.5)],
  ["Go live", at(6, 6.38)],
];
const ChecklistScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - S_CHECK, fps, config: theme.spring.smooth });
  const done = STEPS.filter(([, s]) => frame >= s).length;
  return (
    <AbsoluteFill>
      <Panel top={860} style={{ padding: 0, opacity: interpolate(t, [0, 0.4], [0, 1], clamp), translate: `0px ${(1 - t) * 60}px` }}>
        <div style={{ ...mono(20), display: "flex", justifyContent: "space-between", padding: "26px 34px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <span>At eSolutify</span>
          <span style={{ color: done ? PINK : undefined }}>{done}/3</span>
        </div>
        {STEPS.map(([label, s], i) => {
          const p = ease(frame, s - 2, s + 6);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", padding: "30px 34px", borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.06)" : undefined }}>
              <span style={{ ...mono(20), width: 70 }}>0{i + 1}</span>
              <span style={{ flex: 1, fontFamily: theme.fonts.body, fontSize: 42, color: p > 0 ? "#fff" : "rgba(255,255,255,0.7)" }}>{label}</span>
              <div
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 99,
                  border: `2.5px solid ${p > 0 ? "transparent" : "rgba(255,255,255,0.3)"}`,
                  background: p > 0 ? PILL : undefined,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  scale: String(p > 0 ? 0.7 + 0.3 * p : 1),
                  boxShadow: p > 0 ? `0 0 ${30 * p}px rgba(200,140,255,0.6)` : undefined,
                }}
              >
                {p > 0 ? (
                  <svg width={26} height={26} viewBox="0 0 24 24">
                    <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - p)} />
                  </svg>
                ) : null}
              </div>
            </div>
          );
        })}
      </Panel>
    </AbsoluteFill>
  );
};

const EndScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = (d: number) => {
    const t = spring({ frame: frame - S_END - d, fps, config: theme.spring.smooth });
    return { opacity: interpolate(t, [0, 0.4], [0, 1], clamp), translate: `0px ${(1 - t) * 40}px` };
  };
  const click = S_END + 52;
  const cx = interpolate(frame, [S_END + 18, click - 4], [880, 700], { ...clamp, easing: theme.ease.inOut });
  const cy = interpolate(frame, [S_END + 18, click - 4], [1400, 1060], { ...clamp, easing: theme.ease.inOut });
  const press = ease(frame, click - 3, click) * (1 - ease(frame, click, click + 6));
  const glow = ease(frame, click, click + 10);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", justifyContent: "center", ...up(0) }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 560 }} />
      </div>
      <div style={{ position: "absolute", top: 990, left: 0, right: 0, display: "flex", justifyContent: "center", ...up(6) }}>
        <div
          style={{
            padding: "34px 60px",
            borderRadius: 99,
            background: "#fff",
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 50,
            color: "#16121F",
            letterSpacing: "-0.01em",
            scale: String(1 - press * 0.04),
            boxShadow: `0 0 ${40 + glow * 50}px rgba(190,140,255,${0.35 + glow * 0.35})`,
          }}
        >
          GET YOUR FREE DEMO →
        </div>
      </div>
      <div style={{ position: "absolute", top: 1180, width: "100%", textAlign: "center", ...up(12) }}>
        <div style={{ ...mono(30, "rgba(255,255,255,0.85)"), fontWeight: 600, letterSpacing: "0.2em" }}>Pay only if you love it</div>
        <div style={{ ...mono(22, "rgba(255,255,255,0.4)"), marginTop: 16, letterSpacing: "0.1em", textTransform: "none" }}>esolutify.com</div>
      </div>
      <div style={{ opacity: ease(frame, S_END + 16, S_END + 24) }}>
        <Cursor x={cx} y={cy} press={press} />
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------- audio
const SPEECH: [number, number][] = [
  [0.25, 2.4], [0.43, 8.49], [0.47, 3.31], [0.48, 2.66], [0.46, 3.64], [1.32, 6.18], [1.48, 6.92], [0.01, 1.05],
];
const musicVolume = (frame: number) => {
  const s = frame / FPS;
  let duck = 0;
  SPEECH.forEach(([a, b], i) => {
    const s0 = VO[i] + a - 0.15;
    const s1 = VO[i] + b + 0.25;
    duck = Math.max(duck, interpolate(s, [s0 - 0.2, s0, s1, s1 + 0.4], [0, 1, 1, 0], clamp));
  });
  return 0.6 - 0.36 * duck;
};

export const ShowcaseReel: React.FC = () => {
  const frame = useCurrentFrame();
  const light = frame >= S_LIGHT && frame < S_CARD;
  const logo = frame >= S_LOGO && frame < S_CHECK;
  return (
    <AbsoluteFill style={{ backgroundColor: BG, overflow: "hidden" }}>
      <Backdrop light={light} />
      {frame < S_CAROUSEL + 6 ? <BrowserScene /> : null}
      {frame >= S_CAROUSEL - 6 && frame < S_LIGHT ? <CarouselScene /> : null}
      {frame >= S_CARD && frame < S_MARQUEE ? <DemoCardScene /> : null}
      {frame >= S_MARQUEE && frame < S_LOGO ? (
        <>
          <Row items={ROW1} top={300} dir={-1} />
          <Row items={ROW2} top={1180} dir={1} />
        </>
      ) : null}
      {logo ? <LogoScene /> : null}
      {frame >= S_CHECK && frame < S_END ? <ChecklistScene /> : null}
      {frame >= S_END ? <EndScene /> : null}
      {CARDS.map((c, i) => (
        <Copy key={i} card={c} />
      ))}
      {logo ? null : <Hud light={light} />}
      {VO.map((s, i) => (
        <Sequence key={i} from={f(s)} layout="none">
          <Audio src={staticFile(`audio/showcase/v${i + 1}.wav`)} />
        </Sequence>
      ))}
      <Audio src={staticFile("audio/showcase-kinetic.wav")} volume={musicVolume} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- thumbnail
// The Reel cover: the browser window mid-scroll under the hook line, with the
// offer. Key content inside the 4:5 grid crop (y 285–1635).
export const ShowcaseReelThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <Backdrop />
    <Sequence from={-150} layout="none">
      <BrowserScene />
    </Sequence>
    <div style={{ position: "absolute", left: 40, right: 40, top: 330, textAlign: "center", fontFamily: FONT, textTransform: "uppercase" }}>
      <div style={{ fontSize: 46, fontWeight: 700, color: "#fff" }}>Watch what happens</div>
      <div style={{ fontSize: 108, fontWeight: 800, color: "#fff", lineHeight: 1.04, letterSpacing: "-0.015em" }}>
        when I{" "}
        <span style={{ backgroundImage: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>scroll</span>
      </div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1460, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "22px 44px", borderRadius: 99, background: PILL, fontFamily: FONT, fontWeight: 800, fontSize: 52, color: "#fff", boxShadow: "0 20px 60px -14px rgba(200,90,220,0.7)" }}>
        FREE WEBSITE DEMO
      </div>
    </div>
    <Hud />
  </AbsoluteFill>
);
