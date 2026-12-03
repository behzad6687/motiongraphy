import React, { createContext, useContext } from "react";
import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Img,
  interpolate,
  interpolateColors,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ease } from "../../reel/kit";
import { clamp, theme } from "../../theme";

// Salon De Miel (Sara Lari, Greenfield Park): a 35 s reel from the article
// "Lips and Eyeliner Healing Day by Day", in Persian
// (salondemiel.com/fa/tatoo-lab-va-khat-cheshm-daem-rooz-be-rooz) and in
// English (salondemiel.com/en/permanent-makeup-lips-eyeliner-healing), each
// with that page's own wording.
//   0–140     hook: lip tattoo faded after a week? Most of the time, normal.
//   140–710   the healing timeline, five stages of ~3.8 s: a lip and an
//             eyeliner drawn in the salon's palette change colour stage by stage
//   710–880   aftercare at home, three tips
//   880–1040  Sara's card: call or text (514) 834-4953
// Type: Vazirmatn for Persian and Forum + Figtree for English (the site's
// own), the wordmark in Forum. Music: scripts/gen_story_music.py honey.

export const MIEL_HEALING_DURATION = 1040;
const T_STAGES = 140;
const STAGE = 114;
const T_CARE = T_STAGES + 5 * STAGE; // 710
const T_CTA = 880;

const C = {
  cream: "#FFF9EE",
  cream2: "#FCEFD8",
  ink: "#2A2118",
  ink2: "#5F5345",
  ink3: "#8A7B68",
  honey: "#F2A20C",
  amber: "#D9730B",
  deep: "#231A11",
  line: "#EBDCC0",
  grad: "linear-gradient(135deg,#FFD23F 0%,#F7B21C 45%,#EE8F0C 100%)",
};
const Z = "‌"; // zero-width non-joiner

// stages: when, lips, eyeliner, extra line; plus how the drawing looks
type Stage = {
  lipColor: string;
  linerColor: string;
  liner: number; // stroke width
  swell: number; // lip scale
  flakes: number; // 0..1
  chalk: number; // 0..1
};
const STAGES: Stage[] = [
  {
    lipColor: "#8C1D2C",
    linerColor: "#120E0C",
    liner: 0.17,
    swell: 1.07,
    flakes: 0,
    chalk: 0,
  },
  {
    lipColor: "#9E3A45",
    linerColor: "#2A2320",
    liner: 0.14,
    swell: 1.02,
    flakes: 1,
    chalk: 0.05,
  },
  {
    lipColor: "#E2B3AE",
    linerColor: "#9A928C",
    liner: 0.08,
    swell: 1,
    flakes: 0.15,
    chalk: 1,
  },
  {
    lipColor: "#C4505F",
    linerColor: "#2B2523",
    liner: 0.1,
    swell: 1,
    flakes: 0,
    chalk: 0.15,
  },
  {
    lipColor: "#C24A5C",
    linerColor: "#1E1917",
    liner: 0.1,
    swell: 1,
    flakes: 0,
    chalk: 0,
  },
];


// the words, per language, from that language's page of the article
type Copy = {
  dir: "rtl" | "ltr";
  head: string; // headline font
  headW: number;
  body: string;
  bodyW: number;
  chip: string;
  hook: [string, string];
  answer: string;
  title: string;
  lips: string;
  eyeliner: string;
  stages: { when: string; lip: string; eye: string; note: string }[];
  careChip: string;
  careTitle: string;
  tips: [string, string][];
  careNote: string;
  ctaTitle: string;
  ctaSub: string;
  ctaChip: string;
  ctaLangs: string;
  thumbLabels: [string, string, string];
  arrow: string;
};
const COPY: Record<"fa" | "en", Copy> = {
  fa: {
    dir: "rtl",
    head: theme.fonts.vazir,
    headW: 800,
    body: theme.fonts.vazir,
    bodyW: 700,
    chip: "آرایش دائم · روز به روز",
    hook: ["تاتو لب بعد از یک هفته", `کم${Z}رنگ شد؟`],
    answer: "در بیشتر موارد، کاملاً طبیعی است.",
    title: "روند بهبود، روز به روز",
    lips: "لب",
    eyeliner: "خط چشم",
    stages: [
      { when: "روز ۱ و ۲", lip: "ورم، رنگ پررنگ و تیره", eye: `پلک${Z}ها کمی ورم دارند، خط ضخیم و تیره است`, note: `فعلاً درباره${Z}ی رنگ قضاوت نکنید.` },
      { when: "روز ۳ تا ۷", lip: `پوست کمی پوسته می${Z}شود`, eye: `پوسته${Z}های نازک در طول خط`, note: `پوسته${Z}ها را نکنید: رنگدانه را هم با خود می${Z}برند.` },
      { when: "روز ۷ تا ۱۴", lip: `رنگ کم${Z}رنگ و حالت گچی`, eye: `خط کم${Z}رنگ${Z}تر یا کمی نامنظم`, note: `مرحله${Z}ی محو شدن\nدر بیشتر موارد کاملاً طبیعی است.` },
      { when: `هفته${Z}ی ۳ تا ۶`, lip: `رنگ کم${Z}کم برمی${Z}گردد`, eye: `نتیجه واضح${Z}تر می${Z}شود`, note: `سطح پوست حدود ۲۱ روز بعد ترمیم می${Z}شود.` },
      { when: `هفته${Z}ی ۴ تا ۶`, lip: `جلسه${Z}ی ترمیم`, eye: `جلسه${Z}ی ترمیم`, note: `نتیجه${Z}ی واقعی را در جلسه${Z}ی ترمیم می${Z}سنجیم.` },
    ],
    careChip: "مراقبت در خانه",
    careTitle: `در دوره${Z}ی بهبودی`,
    tips: [
      ["✋", `پوسته${Z}ها و دلمه${Z}ها را نکنید.`],
      ["☀️", `دست${Z}کم ۱۰ روز: نه آفتاب، نه شنا.`],
      ["💋", "برای لب: بالم بدون منتول و عطر، بعد SPF ۳۰."],
    ],
    careNote: "و دستورالعمل مراقبتی بعد از جلسه را دنبال کنید.",
    ctaTitle: "تاتو لب و خط چشم دائم",
    ctaSub: "با سارا، در گرینفیلد پارک",
    ctaChip: "برای سؤال یا گرفتن نوبت، تماس یا پیامک",
    ctaLangs: `خدمات به زبان${Z}های فرانسوی، انگلیسی و فارسی`,
    thumbLabels: ["روز ۲", "روز ۱۰", `هفته${Z}ی ۵`],
    arrow: "←",
  },
  en: {
    dir: "ltr",
    head: theme.fonts.forum,
    headW: 400,
    body: theme.fonts.figtree,
    bodyW: 600,
    chip: "Permanent makeup · day by day",
    hook: ["Lip tattoo faded", "after a week?"],
    answer: "Most of the time, that's normal.",
    title: "The healing timeline, day by day",
    lips: "Lips",
    eyeliner: "Eyeliner",
    stages: [
      { when: "Days 1 and 2", lip: "Swelling, bright and dark colour", eye: "Slightly swollen eyelids, thick and dark line", note: "Don't judge the colour yet." },
      { when: "Days 3 to 7", lip: "The skin peels lightly", eye: "Thin scabs along the line", note: "Let the flakes fall off on their own:\npulling one off can take pigment with it." },
      { when: "Days 7 to 14", lip: "Pale, chalky colour", eye: "Lighter or slightly uneven line", note: "The ghosting phase\nusually a normal part of healing." },
      { when: "Weeks 3 to 6", lip: "The colour gradually returns", eye: "The result becomes clearer", note: "The surface closes up around day 21." },
      { when: "Weeks 4 to 6", lip: "Touch-up", eye: "Touch-up", note: "The true result is judged at the touch-up." },
    ],
    careChip: "Home care",
    careTitle: "While you heal",
    tips: [
      ["✋", "Don't pick at flakes or scabs."],
      ["☀️", "At least 10 days: no sun, no swimming."],
      ["💋", "For lips: a balm with no menthol or fragrance, then SPF 30."],
    ],
    careNote: "And follow the aftercare sheet from your session.",
    ctaTitle: "Permanent lips & eyeliner",
    ctaSub: "with Sara, in Greenfield Park",
    ctaChip: "Questions or appointments: call or text",
    ctaLangs: "Service in French, English and Persian",
    thumbLabels: ["Day 2", "Day 10", "Week 5"],
    arrow: "→",
  },
};
const LangCtx = createContext<Copy>(COPY.fa);
const useCopy = () => useContext(LangCtx);

// ---------------------------------------------------------------- helpers
const useStageMix = () => {
  const frame = useCurrentFrame();
  // continuous stage index: holds on each stage, blends over 16 frames
  const k = Math.max(0, Math.min(STAGES.length - 1, Math.floor((frame - T_STAGES) / STAGE)));
  const local = frame - T_STAGES - k * STAGE;
  const t = k === 0 ? 0 : ease(local, 0, 16, theme.ease.inOut);
  const a = STAGES[Math.max(0, k - 1)];
  const b = STAGES[k];
  const mix = (x: number, y: number) => x + (y - x) * t;
  return {
    k,
    local,
    lipColor: interpolateColors(t, [0, 1], [a.lipColor, b.lipColor]),
    linerColor: interpolateColors(t, [0, 1], [a.linerColor, b.linerColor]),
    liner: mix(a.liner, b.liner),
    swell: mix(a.swell, b.swell),
    flakes: mix(a.flakes, b.flakes),
    chalk: mix(a.chalk, b.chalk),
  };
};

const Rise: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({ frame: frame - at, fps, config: theme.spring.smooth });
  return (
    <div style={{ opacity: interpolate(t, [0, 0.4], [0, 1], clamp), translate: `0px ${(1 - t) * 34}px`, ...style }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => {
  const L = useCopy();
  return (
  <span
    style={{
      display: "inline-block",
      padding: "12px 28px",
      borderRadius: 99,
      background: dark ? "rgba(255,210,63,0.12)" : C.cream2,
      border: `1.5px solid ${dark ? "rgba(255,210,63,0.4)" : C.line}`,
      fontFamily: L.body,
      fontWeight: 600,
      fontSize: 32,
      color: dark ? "#FFD23F" : C.amber,
    }}
  >
    {children}
  </span>
  );
};

const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const d = Math.sin(frame / 60) * 30;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 800px 600px at ${70 + d / 10}% 8%, rgba(255,210,63,0.28), transparent 70%), radial-gradient(ellipse 700px 600px at 10% 95%, rgba(238,143,12,0.16), transparent 70%), ${C.cream}`,
      }}
    />
  );
};

// ---------------------------------------------------------------- drawings
const UPPER =
  "M -1 0 C -0.78 -0.06 -0.58 -0.42 -0.3 -0.42 C -0.15 -0.42 -0.06 -0.31 0 -0.28 C 0.06 -0.31 0.15 -0.42 0.3 -0.42 C 0.58 -0.42 0.78 -0.06 1 0 C 0.6 0.03 0.3 0.07 0 0.07 C -0.3 0.07 -0.6 0.03 -1 0 Z";
const LOWER =
  "M -1 0 C -0.6 0.05 -0.3 0.09 0 0.09 C 0.3 0.09 0.6 0.05 1 0 C 0.8 0.36 0.46 0.6 0 0.6 C -0.46 0.6 -0.8 0.36 -1 0 Z";
const FLAKES: [number, number, number][] = [
  [-0.62, -0.2, 0.05], [-0.35, -0.3, 0.04], [0.2, -0.33, 0.045], [0.55, -0.18, 0.05],
  [-0.5, 0.25, 0.055], [-0.15, 0.4, 0.05], [0.25, 0.35, 0.06], [0.6, 0.2, 0.045], [0.0, 0.22, 0.04],
];

const Lips: React.FC<{ size: number }> = ({ size }) => {
  const m = useStageMix();
  const dark = interpolateColors(0.35, [0, 1], [m.lipColor, "#000000"]);
  return (
    <svg width={size} height={size * 0.62} viewBox="-1.15 -0.62 2.3 1.36" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="lipShine" cx="0.5" cy="0.35" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity={0.45} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`scale(${m.swell})`}>
        <path d={UPPER} fill={m.lipColor} stroke={dark} strokeWidth={0.02} />
        <path d={LOWER} fill={m.lipColor} stroke={dark} strokeWidth={0.02} />
        <path d="M -1 0 C -0.6 0.04 -0.3 0.08 0 0.08 C 0.3 0.08 0.6 0.04 1 0" fill="none" stroke={dark} strokeWidth={0.025} />
        <ellipse cx={0.05} cy={0.32} rx={0.42} ry={0.11} fill="url(#lipShine)" />
        <g opacity={m.chalk * 0.55}>
          <path d={UPPER} fill="#F7EDE6" />
          <path d={LOWER} fill="#F7EDE6" />
        </g>
        {FLAKES.map(([x, y, r], i) => (
          <path
            key={i}
            d={`M ${x - r} ${y} L ${x - r * 0.2} ${y - r * 0.7} L ${x + r} ${y - r * 0.2} L ${x + r * 0.4} ${y + r * 0.6} Z`}
            fill="#FBEFE8"
            stroke="#E8CFC4"
            strokeWidth={0.006}
            opacity={m.flakes * 0.95}
          />
        ))}
      </g>
    </svg>
  );
};

const Eye: React.FC<{ size: number }> = ({ size }) => {
  const m = useStageMix();
  const puff = (m.swell - 1) * 3; // 0..0.2
  const gap = m.flakes > 0.5 ? "0.16 0.035" : m.chalk > 0.5 ? "0.3 0.06" : undefined;
  return (
    <svg width={size} height={size * 0.62} viewBox="-1.25 -0.75 2.5 1.5" style={{ overflow: "visible" }}>
      {/* lid */}
      <path d="M -1.1 -0.05 C -0.6 -0.72 0.6 -0.72 1.15 -0.1 C 0.7 -0.95 -0.7 -0.95 -1.1 -0.05 Z" fill="#F1D3BE" opacity={0.6 + puff} />
      {/* white of the eye */}
      <path d="M -1 0 C -0.5 -0.55 0.5 -0.55 1 0 C 0.5 0.42 -0.5 0.42 -1 0 Z" fill="#FFFDF9" stroke="#C9A58C" strokeWidth={0.02} />
      <clipPath id="eyeClip">
        <path d="M -1 0 C -0.5 -0.55 0.5 -0.55 1 0 C 0.5 0.42 -0.5 0.42 -1 0 Z" />
      </clipPath>
      <g clipPath="url(#eyeClip)">
        <circle cx={0} cy={-0.02} r={0.33} fill="#6B4A2E" />
        <circle cx={0} cy={-0.02} r={0.15} fill="#1A120C" />
        <circle cx={0.09} cy={-0.12} r={0.06} fill="#fff" opacity={0.9} />
      </g>
      {/* lashes */}
      {Array.from({ length: 9 }, (_, i) => {
        const u = -0.8 + i * 0.2;
        const y = -0.5 * (1 - u * u) * 1.05;
        return <line key={i} x1={u} y1={y} x2={u + 0.06 + u * 0.08} y2={y - 0.16} stroke="#1A1411" strokeWidth={0.025} strokeLinecap="round" />;
      })}
      {/* the permanent liner, with its wing */}
      <path
        d="M -0.95 -0.04 C -0.5 -0.6 0.5 -0.6 1.02 -0.04 L 1.24 -0.22"
        fill="none"
        stroke={m.linerColor}
        strokeWidth={m.liner}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={gap}
      />
    </svg>
  );
};

// ---------------------------------------------------------------- scenes
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useCopy();
  const out = ease(frame, T_STAGES - 8, T_STAGES, theme.ease.in);
  const z = 1.06 - 0.06 * ease(frame, 0, T_STAGES);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div
        style={{
          position: "absolute",
          left: 70,
          right: 70,
          top: 250,
          height: 640,
          borderRadius: 44,
          overflow: "hidden",
          boxShadow: "0 30px 70px -30px rgba(70,42,8,0.5)",
        }}
      >
        <Img src={staticFile("clients/salondemiel/procedure.webp")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "35% 60%", scale: String(z) }} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 55%, rgba(35,26,17,0.35))" }} />
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 950, direction: L.dir, textAlign: "center" }}>
        <Rise at={6}>
          <Chip>{L.chip}</Chip>
        </Rise>
        <Rise at={14} style={{ marginTop: 34 }}>
          <div style={{ fontFamily: L.head, fontWeight: L.headW, fontSize: L.dir === "ltr" ? 100 : 82, lineHeight: L.dir === "ltr" ? 1.1 : 1.35, color: C.ink }}>
            {L.hook[0]}
            <br />
            {L.hook[1]}
          </div>
        </Rise>
        <Rise at={62} style={{ marginTop: 30 }}>
          <div style={{ fontFamily: L.body, fontWeight: 700, fontSize: 56, lineHeight: 1.4, color: C.amber }}>{L.answer}</div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const Timeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = useStageMix();
  const L = useCopy();
  const s = L.stages[m.k];
  const inn = ease(frame, T_STAGES, T_STAGES + 12);
  const out = ease(frame, T_CARE - 8, T_CARE, theme.ease.in);
  const pop = spring({ frame: m.local, fps, config: theme.spring.snappy });
  const textO = m.k === 0 ? ease(m.local, 4, 16) : ease(m.local, 6, 18);
  const card = (label: string, child: React.ReactNode, sub: string) => (
    <div
      style={{
        width: 450,
        height: 470,
        borderRadius: 40,
        background: "#FFFDF8",
        border: `1.5px solid ${C.line}`,
        boxShadow: "0 18px 44px -22px rgba(70,42,8,.34)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 30,
        direction: L.dir,
      }}
    >
      <Chip>{label}</Chip>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>{child}</div>
      <div
        style={{
          height: 100,
          padding: "0 26px",
          fontFamily: L.body,
          fontWeight: 600,
          fontSize: 31,
          lineHeight: 1.45,
          color: C.ink2,
          textAlign: "center",
          opacity: textO,
        }}
      >
        {sub}
      </div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - out), direction: L.dir }}>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ fontFamily: L.head, fontWeight: L.headW, fontSize: L.dir === "ltr" ? 68 : 66, color: C.ink }}>{L.title}</div>
        {/* progress: five steps, in reading order */}
        <div style={{ marginTop: 34, display: "flex", justifyContent: "center", alignItems: "center", gap: 0 }}>
          {STAGES.map((_, i) => (
            <React.Fragment key={i}>
              {i ? <div style={{ width: 70, height: 4, background: i <= m.k ? C.honey : C.line }} /> : null}
              <div
                style={{
                  width: i === m.k ? 30 : 22,
                  height: i === m.k ? 30 : 22,
                  borderRadius: 99,
                  background: i <= m.k ? C.grad : C.line,
                  boxShadow: i === m.k ? "0 0 0 8px rgba(242,162,12,0.18)" : undefined,
                }}
              />
            </React.Fragment>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            fontFamily: L.head,
            fontWeight: L.headW,
            fontSize: L.dir === "ltr" ? 110 : 96,
            color: C.amber,
            scale: String(0.9 + 0.1 * pop),
            opacity: textO,
          }}
        >
          {s.when}
        </div>
      </div>
      <div style={{ position: "absolute", top: 740, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40 }}>
        {card(L.lips, <Lips size={360} />, s.lip)}
        {card(L.eyeliner, <Eye size={350} />, s.eye)}
      </div>
      <div style={{ position: "absolute", top: 1290, left: 80, right: 80, textAlign: "center", opacity: textO }}>
        <div
          style={{
            display: "inline-block",
            padding: "26px 40px",
            borderRadius: 30,
            background: m.k === 2 ? C.grad : C.cream2,
            fontFamily: L.body,
            fontWeight: 700,
            fontSize: 40,
            lineHeight: 1.45,
            color: m.k === 2 ? C.deep : C.ink,
            whiteSpace: "pre-line",
          }}
        >
          {s.note}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Care: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useCopy();
  const inn = ease(frame, T_CARE, T_CARE + 10);
  const out = ease(frame, T_CTA - 8, T_CTA, theme.ease.in);
  return (
    <AbsoluteFill style={{ opacity: inn * (1 - out), direction: L.dir }}>
      <div style={{ position: "absolute", top: 300, left: 70, right: 70, textAlign: "center" }}>
        <Rise at={T_CARE + 2}>
          <Chip>{L.careChip}</Chip>
        </Rise>
        <Rise at={T_CARE + 10} style={{ marginTop: 26 }}>
          <div style={{ fontFamily: L.head, fontWeight: L.headW, fontSize: L.dir === "ltr" ? 84 : 70, lineHeight: 1.35, color: C.ink }}>{L.careTitle}</div>
        </Rise>
      </div>
      <div style={{ position: "absolute", top: 640, left: 80, right: 80 }}>
        {L.tips.map(([icon, text], i) => (
          <Rise key={i} at={T_CARE + 24 + i * 22} style={{ marginBottom: 30 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 30,
                padding: "34px 40px",
                borderRadius: 34,
                background: "#FFFDF8",
                border: `1.5px solid ${C.line}`,
                boxShadow: "0 14px 34px -20px rgba(70,42,8,.35)",
              }}
            >
              <div style={{ width: 92, height: 92, flexShrink: 0, borderRadius: 26, background: C.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50 }}>
                {icon}
              </div>
              <div style={{ fontFamily: L.body, fontWeight: L.bodyW, fontSize: 44, lineHeight: 1.4, color: C.ink }}>{text}</div>
            </div>
          </Rise>
        ))}
        <Rise at={T_CARE + 100} style={{ marginTop: 18, textAlign: "center" }}>
          <div style={{ fontFamily: L.body, fontWeight: 600, fontSize: 34, lineHeight: 1.5, color: C.ink3 }}>{L.careNote}</div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

const Wordmark: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 26 * scale, direction: "ltr" }}>
    <div style={{ textAlign: "left" }}>
      <div style={{ fontFamily: theme.fonts.forum, fontSize: 92 * scale, lineHeight: 1, letterSpacing: "0.04em", color: "#F7B21C" }}>SALON DE MIEL</div>
      <div style={{ marginTop: 12 * scale, fontFamily: theme.fonts.figtree, fontWeight: 600, fontSize: 30 * scale, letterSpacing: "0.42em", color: "#F3E6CF", textAlign: "right", paddingRight: 8 * scale }}>
        SARA LARI
      </div>
    </div>
    <Img src={staticFile("clients/salondemiel/emblem.png")} style={{ height: 150 * scale }} />
  </div>
);

const Cta: React.FC = () => {
  const frame = useCurrentFrame();
  const L = useCopy();
  const inn = ease(frame, T_CTA - 6, T_CTA + 8);
  return (
    <AbsoluteFill
      style={{
        opacity: inn,
        background: `radial-gradient(ellipse 800px 700px at 50% 35%, rgba(242,162,12,0.22), transparent 70%), ${C.deep}`,
        direction: L.dir,
      }}
    >
      <div style={{ position: "absolute", top: 380, left: 60, right: 60 }}>
        <Rise at={T_CTA + 2}>
          <Wordmark />
        </Rise>
      </div>
      <div style={{ position: "absolute", top: 700, left: 70, right: 70, textAlign: "center" }}>
        <Rise at={T_CTA + 16}>
          <div style={{ fontFamily: L.head, fontWeight: L.headW, fontSize: L.dir === "ltr" ? 80 : 68, lineHeight: 1.3, color: "#FFF9EE" }}>{L.ctaTitle}</div>
          <div style={{ marginTop: 10, fontFamily: L.body, fontWeight: 600, fontSize: 40, lineHeight: 1.5, color: "#D9C9AE" }}>{L.ctaSub}</div>
        </Rise>
        <Rise at={T_CTA + 34} style={{ marginTop: 64 }}>
          <Chip dark>{L.ctaChip}</Chip>
          <div
            style={{
              margin: "26px auto 0",
              display: "inline-block",
              padding: "26px 56px",
              borderRadius: 99,
              background: C.grad,
              fontFamily: theme.fonts.vazir,
              fontWeight: 800,
              fontSize: 64,
              color: C.deep,
              direction: "ltr",
              boxShadow: "0 22px 60px -18px rgba(242,162,12,0.7)",
            }}
          >
            (514) 834-4953
          </div>
        </Rise>
        <Rise at={T_CTA + 50} style={{ marginTop: 40 }}>
          <div style={{ fontFamily: L.body, fontWeight: 600, fontSize: 34, color: "#BFAF95" }}>{L.ctaLangs}</div>
        </Rise>
      </div>
    </AbsoluteFill>
  );
};

export const MielHealingReel: React.FC<{ lang: "fa" | "en" }> = ({ lang }) => {
  const frame = useCurrentFrame();
  return (
    <LangCtx.Provider value={COPY[lang]}>
    <AbsoluteFill style={{ backgroundColor: C.cream }}>
      <Backdrop />
      {frame < T_STAGES + 2 ? <Hook /> : null}
      {frame >= T_STAGES - 2 && frame < T_CARE + 2 ? <Timeline /> : null}
      {frame >= T_CARE - 2 && frame < T_CTA + 2 ? <Care /> : null}
      {frame >= T_CTA - 8 ? <Cta /> : null}
      <Audio src={staticFile("audio/miel-healing.wav")} volume={0.85} />
    </AbsoluteFill>
    </LangCtx.Provider>
  );
};

// ---------------------------------------------------------------- thumbnail
// The cover: the hook over the lips at their palest and darkest, with the
// brand. Key content inside the 4:5 grid crop (y 285–1635).
export const MielHealingThumb: React.FC<{ lang: "fa" | "en" }> = ({ lang }) => {
  const L = COPY[lang];
  return (
    <LangCtx.Provider value={L}>
      <AbsoluteFill style={{ backgroundColor: C.cream, direction: L.dir }}>
        <Backdrop />
        <div style={{ position: "absolute", top: 330, left: 60, right: 60, textAlign: "center" }}>
          <Chip>{L.chip}</Chip>
          <div style={{ marginTop: 34, fontFamily: L.head, fontWeight: L.headW, fontSize: L.dir === "ltr" ? 112 : 92, lineHeight: L.dir === "ltr" ? 1.08 : 1.35, color: C.ink }}>
            {L.hook[0]}
            <br />
            <span style={{ color: C.amber }}>{L.hook[1]}</span>
          </div>
        </div>
        <div style={{ position: "absolute", top: 880, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 26, alignItems: "center" }}>
          <ThumbLips color="#8C1D2C" label={L.thumbLabels[0]} />
          <div style={{ fontSize: 52, color: C.honey, fontFamily: L.body }}>{L.arrow}</div>
          <ThumbLips color="#E2B3AE" chalk label={L.thumbLabels[1]} />
          <div style={{ fontSize: 52, color: C.honey, fontFamily: L.body }}>{L.arrow}</div>
          <ThumbLips color="#C24A5C" label={L.thumbLabels[2]} />
        </div>
        <div style={{ position: "absolute", top: 1330, left: 60, right: 60, textAlign: "center" }}>
          <div style={{ fontFamily: L.body, fontWeight: 700, fontSize: 54, color: C.amber }}>{L.answer}</div>
        </div>
      </AbsoluteFill>
    </LangCtx.Provider>
  );
};

const ThumbLips: React.FC<{ color: string; chalk?: boolean; label: string }> = ({ color, chalk, label }) => {
  const L = useCopy();
  return (
  <div style={{ textAlign: "center" }}>
    <svg width={240} height={142} viewBox="-1.15 -0.62 2.3 1.36">
      <path d={UPPER} fill={color} />
      <path d={LOWER} fill={color} />
      {chalk ? (
        <g opacity={0.5}>
          <path d={UPPER} fill="#F7EDE6" />
          <path d={LOWER} fill="#F7EDE6" />
        </g>
      ) : null}
    </svg>
    <div style={{ marginTop: 14, fontFamily: L.body, fontWeight: 700, fontSize: 38, color: C.ink2 }}>{label}</div>
  </div>
  );
};
