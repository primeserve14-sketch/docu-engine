import React from "react";
import { Sfx, type SfxRole } from "../coldframe-sound";

export type DocuFoleyRole =
  | "paper_slide"
  | "marker_swipe"
  | "stamp_hit"
  | "whoosh"
  | "pop"
  | "sub_boom"
  | "tick";

const FOLEY_MAP: Record<DocuFoleyRole, { role: SfxRole; volume: number; alignPeak: boolean }> = {
  paper_slide: { role: "open", volume: 0.34, alignPeak: true },
  marker_swipe: { role: "select", volume: 0.28, alignPeak: false },
  stamp_hit: { role: "impact", volume: 0.56, alignPeak: false },
  whoosh: { role: "whoosh", volume: 0.40, alignPeak: true },
  pop: { role: "pop", volume: 0.36, alignPeak: false },
  sub_boom: { role: "impact-soft", volume: 0.58, alignPeak: false },
  tick: { role: "tick", volume: 0.26, alignPeak: false },
};

/**
 * Synced documentary foley wrapper mapping narrative actions to verified CC0 samples
 * inside `public/sfx/` via `coldframe-sound.tsx`.
 */
export const FoleySfx: React.FC<{
  cue: DocuFoleyRole;
  at: number; // MUST match the exact visual trigger frame (wordFrame)
  volume?: number;
  variant?: number;
}> = ({ cue, at, volume, variant }) => {
  const spec = FOLEY_MAP[cue];
  return (
    <Sfx
      role={spec.role}
      at={at}
      volume={volume ?? spec.volume}
      variant={variant}
      alignPeak={spec.alignPeak}
    />
  );
};
