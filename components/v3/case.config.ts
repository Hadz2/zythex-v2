/**
 * Launch Case configuration. A future themed case swaps this object: textures, colours, copy and the
 * reward card. The reward here is fictional, for the design preview only: no value is issued, and
 * there is no eligibility, odds, claiming or redemption logic anywhere in the component.
 */
export type CaseTheme = {
  id: string;
  name: string;
  tag: string;
  /** Transparent open, empty case (1254 × 1254). Used for the base and the lid lining. */
  open: string;
  /** Closed case render (1448 × 1086). Projected onto the lid exterior. */
  closed: string;
  /** Lining / rim colour of the lid shell. */
  shell: string;
  glow: string;
  card: {
    /** Blank card art (no text). Until it arrives the card face is drawn in code. */
    art?: string;
    value: string;
    label: string;
  };
  copy: { title: [string, string]; hint: string[]; desc: string; doneTag: string; doneDesc: string };
  /** Interaction tuning, from the approved demo. */
  feel: { travel: number; travelCap: number; latches: [number, number]; swingMs: number; riseMs: number; bobS: number };
};

export const LAUNCH_CASE: CaseTheme = {
  id: "launch",
  name: "Launch Case",
  tag: "Zythex Vault",
  open: "/c5v/case/empty.webp",
  closed: "/c5v/case/closed.webp",
  shell: "#063937",
  glow: "#45ffe6",
  card: { value: "$25", label: "Store credit" },
  copy: {
    title: ["Unlock your", "Launch Case."],
    hint: ["Swipe back and forth", "Keep swiping", "Almost open", "Opening…"],
    desc: "Swipe back and forth without lifting your finger to open the case.",
    doneTag: "Case unlocked",
    doneDesc: "Demo reward only. No credit has been issued.",
  },
  feel: { travel: 2.25, travelCap: 1125, latches: [0.32, 0.68], swingMs: 1050, riseMs: 760, bobS: 3 },
};
