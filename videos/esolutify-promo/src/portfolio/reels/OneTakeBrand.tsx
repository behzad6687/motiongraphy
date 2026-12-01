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

// "Into the e": the eSolutify brand one-take. She dives through the centre of
// a giant red "e" (the logo's speech-bubble mark) and passes through one world
// per service, each labelled, ending at a pool while the business runs:
//   the e            dive in                                brand-c1.mp4 (into the website stairs)
//   website stairs   01 Websites                            brand-c2.mp4
//   sound + chat     02 AI receptionist & chatbots          brand-c3.mp4
//   map pin          03 Local SEO                           brand-c4.mp4
//   posts + hearts   04 Ads & social                        brand-c5.mp4
//   app icons        05 Apps                                brand-c6.mp4 (ends at the pool)
// Each clip is Seedance, chained start/end on shared keyframes, so the take
// never cuts. Music: scripts/gen_story_music.py inside, with timed effects
// (public/audio/one-take-brand-mix.wav, scripts/mix_one_take_brand.py).

const SRC = "stories/one-take";
// [file, trimBefore (composition frames), frames until the next clip starts]
// Each clip after the first starts X frames early and fades in over the end
// of the one before (they share the keyframe, so it reads as one move), so
// a clip's slot is its length minus X.
const X = 4;
const SEGS: [string, number, number][] = [
  ["brand-c1.mp4", 0, 181],
  ["brand-c2.mp4", 0, 151 - X],
  ["brand-c3.mp4", 0, 151 - X],
  ["brand-c4.mp4", 0, 151 - X],
  ["brand-c5.mp4", 0, 151 - X],
  ["brand-c6.mp4", 0, 151 - X],
];
const STARTS = SEGS.reduce<number[]>((acc, [, , n], i) => [...acc, (acc[i] ?? 0) + n], [0]);
const END = STARTS[SEGS.length];
export const ONE_TAKE_BRAND_DURATION = END + 130;

const TEAL = "#FF6B6B"; // the accent: eSolutify red, lifted for dark scenes
const VIOLET = "#FFB4A2";

const Clips: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {SEGS.map(([file, trim], i) => {
        const from = STARTS[i] - (i ? X : 0);
        const to = i < SEGS.length - 1 ? STARTS[i + 1] : END + 8;
        if (frame < from || frame >= to) return null;
        const o = i ? ease(frame, from, from + X, theme.ease.inOut) : 1;
        return (
          <AbsoluteFill key={i} style={{ opacity: o }}>
            <Sequence from={from} layout="none">
              <OffthreadVideo
                src={staticFile(`${SRC}/${file}`)}
                trimBefore={trim}
                muted
                style={{ width: 1080, height: 1920, objectFit: "cover" }}
              />
            </Sequence>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

// on-screen labels: [from, to, step (0 = none), big line, small line]
// each label comes in when its world appears in the clip (W), not on the join
const W = [125, STARTS[1] + 75, STARTS[2] + 45, STARTS[3] + 40, STARTS[4] + 55, STARTS[5] + 60];
const LABELS: [number, number, number, string, string][] = [
  [6, 66, 0, "What's inside", "eSolutify?"],
  [W[0], W[1] - 6, 1, "Websites people explore.", "Websites"],
  [W[1], W[2] - 6, 2, "Every call and chat answered.", "AI receptionist & chat"],
  [W[2], W[3] - 6, 3, "Found first on the map.", "Local SEO"],
  [W[3], W[4] - 6, 4, "Seen where people scroll.", "Ads & social"],
  [W[4], W[5] - 6, 5, "Right in their pocket.", "Apps"],
  [W[5] + 10, END - 2, 0, "Your business, running.", "You, off the clock."],
];

const Label: React.FC<{ l: (typeof LABELS)[number] }> = ({ l }) => {
  const frame = useCurrentFrame();
  const [from, to, step, big, small] = l;
  if (frame < from - 2 || frame > to + 8) return null;
  const a = ease(frame, from, from + 10);
  const out = ease(frame, to, to + 8, theme.ease.in);
  const o = a * (1 - out);
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top: from < 90 ? 170 : 290,
        textAlign: "center",
        opacity: o,
        filter: o < 1 ? `blur(${(1 - o) * 10}px)` : undefined,
        translate: `0px ${(1 - a) * 22 - out * 16}px`,
      }}
    >
      {step ? (
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "12px 28px",
            borderRadius: 99,
            background: "rgba(5,8,12,0.78)",
            border: `2px solid ${TEAL}`,
            fontFamily: theme.fonts.mono,
            fontWeight: 600,
            fontSize: 32,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: TEAL,
            marginBottom: 18,
          }}
        >
          <span style={{ color: "#fff" }}>0{step}/05</span> {small}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: theme.fonts.display,
          fontWeight: 800,
          fontSize: step ? 84 : 96,
          lineHeight: 1.02,
          letterSpacing: "-0.02em",
          color: "#fff",
          textShadow: "0 4px 30px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.6)",
        }}
      >
        {big}
      </div>
      {!step && small ? (
        <div
          style={{
            marginTop: 10,
            fontFamily: theme.fonts.display,
            fontWeight: 700,
            fontSize: 64,
            color: "#FFE3DE",
            textShadow: "0 4px 24px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.8)",
          }}
        >
          {small}
        </div>
      ) : null}
    </div>
  );
};

const TopShade: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(3,6,10,0.6) 0%, rgba(3,6,10,0.25) 20%, transparent 32%)",
        opacity: frame < END ? 1 : 0,
      }}
    />
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = (d: number): React.CSSProperties => {
    const t = spring({ frame: frame - END - d, fps, config: theme.spring.smooth });
    return { opacity: interpolate(t, [0, 0.4], [0, 1], clamp), translate: `0px ${(1 - t) * 30}px` };
  };
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 900px 700px at 50% 70%, rgba(150,20,30,0.5), transparent 70%), radial-gradient(ellipse 700px 500px at 50% 20%, rgba(90,20,40,0.35), transparent 70%), #05080C`,
        opacity: ease(frame, END - 6, END + 8),
      }}
    >
      <div style={{ position: "absolute", left: 60, right: 60, top: 380, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.02em" }}>
        <div style={{ fontSize: 84, lineHeight: 1.04, color: "#fff", ...up(0) }}>Everything your business needs.</div>
        <div
          style={{
            fontSize: 96,
            lineHeight: 1.02,
            marginTop: 6,
            backgroundImage: `linear-gradient(95deg, ${TEAL}, ${VIOLET})`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            ...up(16),
          }}
        >
          In one place.
        </div>
        <div style={{ marginTop: 34, fontFamily: theme.fonts.mono, fontSize: 25, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.72)", lineHeight: 1.7, ...up(28) }}>
          Websites · AI receptionist · Chatbots
          <br />
          Local SEO · Ads · Social · Apps
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", ...up(38) }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 440 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1280, display: "flex", flexDirection: "column", alignItems: "center", ...up(48) }}>
        <div style={{ fontFamily: theme.fonts.body, fontSize: 34, color: "rgba(255,255,255,0.85)" }}>Free website demo, pay only if you love it</div>
        <div
          style={{
            marginTop: 16,
            padding: "22px 46px",
            borderRadius: 99,
            background: "#fff",
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: 54,
            color: "#05080C",
            boxShadow: `0 0 60px -6px ${TEAL}88`,
          }}
        >
          Comment DEMO 👇
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const OneTakeBrand: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {frame < END + 8 ? <Clips /> : null}
      <TopShade />
      {LABELS.map((l, i) => (
        <Label key={i} l={l} />
      ))}
      {frame >= END - 6 ? <EndCard /> : null}
      <Audio src={staticFile("audio/one-take-brand-mix.wav")} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- thumbnail
// The cover: the giant red e at night, her running at it, under the hook.
export const OneTakeBrandThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Img src={staticFile(`${SRC}/brand-cover.png`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(6,3,4,0.9) 0%, rgba(6,3,4,0.7) 18%, rgba(6,3,4,0.15) 30%, transparent 36%)",
      }}
    />
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.02em" }}>
      <div style={{ fontSize: 104, lineHeight: 1.02, color: "#fff", textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
        What's inside
        <br />
        <span style={{ color: TEAL }}>eSolutify?</span>
      </div>
    </div>
  </AbsoluteFill>
);
