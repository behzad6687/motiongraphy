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

// "Somewhere to go": a one-take dive into the Maya website
// (esolutify.com/demo/maya), after the "Beyond the Canvas" reference. A giant
// phone in the floor shows the site's hero; she dives into the butter chicken,
// slides down a river of sauce, lands in a pot of dum biryani ("rice sealed
// with the meat"), tears through the dough seal and sits down at a table as
// the karahi arrives. Soundtrack: the client's "Harmonium Folk Melody"
// (public/audio/harmonium-folk-melody.wav) with timed effects (splash, slide,
// whoosh, rice, crust tear, dining room, sizzle, boom) mixed into
// public/audio/one-take-maya-mix.wav.
//   0–A        public/stories/one-take/maya-a.mp4 (Seedance, from maya-start.png)
//   A–B        maya-b.mp4, started on maya-a's last frame, ending on the table
//   LINE       the site's own line over the table
//   END        end card: "A website isn't something to look at. It's somewhere to go."

const A = 301; // maya-a: 241 frames at 24 fps
const B = A + 361; // maya-b: 289 frames at 24 fps
const LINE = 603; // she sits down
const END = B;
export const ONE_TAKE_MAYA_DURATION = END + 120;

const SRC = "stories/one-take";

const Clip: React.FC<{ src: string; from: number; to: number }> = ({ src, from, to }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  return (
    <AbsoluteFill>
      <Sequence from={from} layout="none">
        <OffthreadVideo
          src={staticFile(src)}
          muted
          style={{ width: 1080, height: 1920, objectFit: "cover" }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// the site's own line, set like its hero (serif, the second half in amber italic)
const SiteLine: React.FC = () => {
  const frame = useCurrentFrame();
  const a = ease(frame, LINE, LINE + 16);
  const b = ease(frame, LINE + 14, LINE + 30);
  const out = ease(frame, END - 8, END);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(14,8,4,0.7) 0%, rgba(14,8,4,0.35) 22%, transparent 36%)",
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
          fontFamily: theme.fonts.news,
          fontWeight: 600,
          fontSize: 88,
          lineHeight: 1.02,
          letterSpacing: "-0.02em",
          color: "#FFF4E6",
          textShadow: "0 4px 30px rgba(0,0,0,0.6)",
        }}
      >
        <div style={{ opacity: a, translate: `0px ${(1 - a) * 24}px` }}>Pull up a chair,</div>
        <div
          style={{
            opacity: b,
            translate: `0px ${(1 - b) * 24}px`,
            fontStyle: "italic",
            color: "#F3B04A",
          }}
        >
          or order in.
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1580,
          textAlign: "center",
          fontFamily: theme.fonts.mono,
          fontSize: 22,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "rgba(255,244,230,0.85)",
          opacity: b,
          textShadow: "0 2px 12px rgba(0,0,0,0.8)",
        }}
      >
        Maya · East Indian cuisine · website by eSolutify
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const up = (d: number): React.CSSProperties => {
    const t = spring({ frame: frame - END - d, fps, config: theme.spring.smooth });
    return {
      opacity: interpolate(t, [0, 0.4], [0, 1], clamp),
      translate: `0px ${(1 - t) * 30}px`,
    };
  };
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(ellipse 900px 800px at 50% 60%, #3A1E0E 0%, #1A0D06 60%, #0E0703 100%)",
        opacity: ease(frame, END - 6, END + 8),
      }}
    >
      <div style={{ position: "absolute", left: 70, right: 70, top: 420, textAlign: "center" }}>
        <div
          style={{
            fontFamily: theme.fonts.news,
            fontWeight: 500,
            fontSize: 74,
            lineHeight: 1.08,
            letterSpacing: "-0.02em",
            color: "rgba(255,244,230,0.75)",
            ...up(0),
          }}
        >
          A website isn't something
          <br />
          to look at.
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: theme.fonts.news,
            fontWeight: 600,
            fontStyle: "italic",
            fontSize: 108,
            lineHeight: 1.0,
            letterSpacing: "-0.02em",
            color: "#F3B04A",
            ...up(18),
          }}
        >
          It's somewhere to go.
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", ...up(34) }}>
        <Img src={staticFile("brand/logo.png")} style={{ width: 460 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1330, display: "flex", justifyContent: "center", ...up(44) }}>
        <div
          style={{
            padding: "22px 44px",
            borderRadius: 99,
            background: "#FFF4E6",
            fontFamily: theme.fonts.display,
            fontWeight: 800,
            fontSize: 46,
            color: "#1A0D06",
            boxShadow: "0 18px 50px -12px rgba(243,176,74,0.5)",
          }}
        >
          Comment <span style={{ color: "#C2410C" }}>DEMO</span> for a free one
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const OneTakeMaya: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Clip src={`${SRC}/maya-a.mp4`} from={0} to={A} />
      <Clip src={`${SRC}/maya-b.mp4`} from={A} to={END + 8} />
      {frame >= LINE && frame < END ? <SiteLine /> : null}
      {frame >= END - 6 ? <EndCard /> : null}
      <Audio src={staticFile("audio/one-take-maya-mix.wav")} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- thumbnail
// The Reel cover: the opening frame (the phone in the floor, mid-ripple),
// with the hook on top. Key content inside the 4:5 grid crop.
export const OneTakeMayaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Img src={staticFile(`${SRC}/maya-start.png`)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(14,8,4,0.92) 0%, rgba(14,8,4,0.75) 20%, rgba(14,8,4,0.2) 34%, transparent 42%)",
      }}
    />
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center" }}>
      <div
        style={{
          fontFamily: theme.fonts.news,
          fontWeight: 600,
          fontSize: 100,
          lineHeight: 1.0,
          letterSpacing: "-0.02em",
          color: "#FFF4E6",
          textShadow: "0 4px 30px rgba(0,0,0,0.6)",
        }}
      >
        Don't look at it.
        <br />
        <span style={{ fontStyle: "italic", color: "#F3B04A" }}>Dive in.</span>
      </div>
    </div>
  </AbsoluteFill>
);
