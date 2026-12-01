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

// "The call that answers itself": a one-take for the AI voice receptionist,
// in the style of the Maya one-take. At 9:42 pm she calls a dental clinic on a
// giant phone in the floor; the call's sound wave rises out of the screen, she
// dives in and rides it, lands on a giant calendar, drops through the slot
// that lights up for her, and lands in the dentist's chair the next morning.
// Music only (scripts/gen_story_music.py answer: one ring, picked up).
//   0–A     public/stories/one-take/call-a.mp4 (Seedance, from call-start.png)
//   A–B     call-b.mp4, started on call-a's last frame, ending in the chair
//   LINE    "Booked at 9:42 pm. Answered on the first ring."
//   END     end card: "Every call answered. Every slot filled." + Sol's number

const A = 301; // call-a: 241 frames at 24 fps
const B = A + 361; // call-b: 289 frames at 24 fps
const LINE = 603;
const END = B;
export const ONE_TAKE_CALL_DURATION = END + 135;

const SRC = "stories/one-take";
const TEAL = "#5EEAD4";
const VIOLET = "#B79CFF";

const Clip: React.FC<{ src: string; from: number; to: number }> = ({ src, from, to }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  return (
    <AbsoluteFill>
      <Sequence from={from} layout="none">
        <OffthreadVideo src={staticFile(src)} muted style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </Sequence>
    </AbsoluteFill>
  );
};

const Line: React.FC = () => {
  const frame = useCurrentFrame();
  const a = ease(frame, LINE, LINE + 16);
  const b = ease(frame, LINE + 16, LINE + 32);
  const out = ease(frame, END - 8, END);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(4,10,14,0.78) 0%, rgba(4,10,14,0.4) 22%, transparent 36%)",
          opacity: a,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          top: 300,
          textAlign: "center",
          fontFamily: theme.fonts.display,
          fontWeight: 800,
          letterSpacing: "-0.02em",
          textShadow: "0 4px 30px rgba(0,0,0,0.6)",
        }}
      >
        <div style={{ fontSize: 84, lineHeight: 1.05, color: "#fff", opacity: a, translate: `0px ${(1 - a) * 24}px` }}>
          Booked at 9:42 pm.
        </div>
        <div style={{ marginTop: 10, fontSize: 56, lineHeight: 1.1, color: TEAL, opacity: b, translate: `0px ${(1 - b) * 24}px` }}>
          Answered on the first ring.
        </div>
      </div>
    </AbsoluteFill>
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
        background: `radial-gradient(ellipse 900px 700px at 50% 70%, rgba(60,40,140,0.55), transparent 70%), radial-gradient(ellipse 700px 500px at 50% 20%, rgba(20,90,90,0.4), transparent 70%), #05080C`,
        opacity: ease(frame, END - 6, END + 8),
      }}
    >
      <div style={{ position: "absolute", left: 60, right: 60, top: 400, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.02em" }}>
        <div style={{ fontSize: 96, lineHeight: 1.02, color: "#fff", ...up(0) }}>Every call answered.</div>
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
          Every slot filled.
        </div>
        <div style={{ marginTop: 34, fontFamily: theme.fonts.mono, fontSize: 26, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(255,255,255,0.7)", ...up(28) }}>
          AI receptionist · 24/7 · books your calendar
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", ...up(38) }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 440 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1260, display: "flex", flexDirection: "column", alignItems: "center", ...up(48) }}>
        <div style={{ fontFamily: theme.fonts.body, fontSize: 34, color: "rgba(255,255,255,0.85)" }}>Call Sol, our AI receptionist</div>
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
          📞 +1 365 360 3545
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const OneTakeCall: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Clip src={`${SRC}/call-a.mp4`} from={0} to={A} />
      <Clip src={`${SRC}/call-b.mp4`} from={A} to={END + 8} />
      {frame >= LINE && frame < END ? <Line /> : null}
      {frame >= END - 6 ? <EndCard /> : null}
      <Audio src={staticFile("audio/one-take-call.wav")} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- thumbnail
export const OneTakeCallThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Img src={staticFile(`${SRC}/call-start.png`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(4,8,12,0.92) 0%, rgba(4,8,12,0.75) 20%, rgba(4,8,12,0.2) 34%, transparent 42%)",
      }}
    />
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.02em" }}>
      <div style={{ fontSize: 108, lineHeight: 1.02, color: "#fff", textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
        9:42 pm.
        <br />
        <span style={{ color: TEAL }}>Who answers?</span>
      </div>
    </div>
  </AbsoluteFill>
);
