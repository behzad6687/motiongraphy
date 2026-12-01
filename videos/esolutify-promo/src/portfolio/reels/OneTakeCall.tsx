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

// "The call that answers itself" (v2): a one-take for the AI voice
// receptionist. At 9:42 pm, with the clinic closed, she calls; someone still
// answers. She dives into the call and goes through a different wave for each
// thing the receptionist does, each one labelled:
//   sound wave       answered on the first ring          call-a.mp4 (0–4.5 s)
//   letters          in her language                     call-w1.mp4
//   calendar pages   booked into the calendar (the 20th) call-w2.mp4
//   chat bubbles     confirmation texted                 call-w3.mp4
//   the chair        in the chair by morning             call-w4.mp4
// Each clip is Seedance, chained start/end on shared keyframes, so the take
// never cuts. Soundtrack: the client's "Curious Motif" with timed effects
// (public/audio/one-take-call-mix.wav, scripts/mix_one_take_call.py).

const SRC = "stories/one-take";
// [file, trimBefore (composition frames), length in output frames]
// call-w3 opens on a stray close-up: its first 22 source frames are cut so it
// starts on call-w2's last frame.
const SEGS: [string, number, number][] = [
  ["call-a.mp4", 0, 135],
  ["call-w1.mp4", 0, 151],
  ["call-w2.mp4", 0, 181],
  ["call-w3.mp4", 28, 123],
  ["call-w4.mp4", 0, 181],
];
const STARTS = SEGS.reduce<number[]>((acc, [, , n], i) => [...acc, (acc[i] ?? 0) + n], [0]);
const END = STARTS[SEGS.length];
export const ONE_TAKE_CALL_DURATION = 930; // the song fades out with the end card

const TEAL = "#5EEAD4";
const VIOLET = "#B79CFF";

const Clips: React.FC = () => {
  const frame = useCurrentFrame();
  const i = STARTS.findIndex((s, k) => k < SEGS.length && frame >= s && frame < STARTS[k + 1]);
  if (i < 0) return null;
  const [file, trim] = SEGS[i];
  return (
    <AbsoluteFill>
      <Sequence from={STARTS[i]} layout="none" key={i}>
        <OffthreadVideo
          src={staticFile(`${SRC}/${file}`)}
          trimBefore={trim}
          muted
          style={{ width: 1080, height: 1920, objectFit: "cover" }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// on-screen labels: [from, to, step (0 = none), big line, small line]
const LABELS: [number, number, number, string, string][] = [
  [6, 48, 0, "9:42 pm.", "The clinic is closed."],
  [50, 88, 0, "Someone still answers.", ""],
  [92, STARTS[1] - 4, 1, "On the first ring.", "Answered"],
  [STARTS[1] + 8, STARTS[2] - 4, 2, "In her language.", "Understood"],
  [STARTS[2] + 8, STARTS[3] + 30, 3, "Into the calendar.", "Booked"],
  [STARTS[3] + 40, STARTS[4] - 4, 4, "Confirmation texted.", "Sent"],
  [STARTS[4] + 80, END - 2, 0, "In the chair by morning.", ""],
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
          <span style={{ color: "#fff" }}>0{step}/04</span> {small}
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
            fontSize: 60,
            color: TEAL,
            textShadow: "0 4px 24px rgba(0,0,0,0.8)",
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
        background: `radial-gradient(ellipse 900px 700px at 50% 70%, rgba(60,40,140,0.55), transparent 70%), radial-gradient(ellipse 700px 500px at 50% 20%, rgba(20,90,90,0.4), transparent 70%), #05080C`,
        opacity: ease(frame, END - 6, END + 8),
      }}
    >
      <div style={{ position: "absolute", left: 60, right: 60, top: 380, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.02em" }}>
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
        <div style={{ marginTop: 34, fontFamily: theme.fonts.mono, fontSize: 25, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,255,255,0.72)", lineHeight: 1.7, ...up(28) }}>
          AI receptionist · 24/7
          <br />
          Any language · books your calendar
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", ...up(38) }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 440 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1280, display: "flex", flexDirection: "column", alignItems: "center", ...up(48) }}>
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
      {frame < END + 8 ? <Clips /> : null}
      <TopShade />
      {LABELS.map((l, i) => (
        <Label key={i} l={l} />
      ))}
      {frame >= END - 6 ? <EndCard /> : null}
      <Audio src={staticFile("audio/one-take-call-mix.wav")} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- thumbnail
// The four waves side by side would be busy; the cover is the letters wave
// (the most striking frame) under the hook.
export const OneTakeCallThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Img src={staticFile(`${SRC}/call-cover.png`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(4,8,12,0.92) 0%, rgba(4,8,12,0.75) 20%, rgba(4,8,12,0.2) 34%, transparent 42%)",
      }}
    />
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", fontFamily: theme.fonts.display, fontWeight: 800, letterSpacing: "-0.02em" }}>
      <div style={{ fontSize: 100, lineHeight: 1.02, color: "#fff", textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
        9:42 pm.
        <br />
        <span style={{ color: TEAL }}>Clinic closed.</span>
        <br />
        Still booked.
      </div>
    </div>
  </AbsoluteFill>
);
