import React from "react";
import { Ep02LongDoc, EP02_LONG_FRAMES } from "./Ep02LongDoc";
import { Ep02ShortVertical, EP02_SHORT_FRAMES } from "./Ep02ShortVertical";

export const EP02_DURATIONS = {
  long: EP02_LONG_FRAMES,
  short01: EP02_SHORT_FRAMES.short01,
  short02: EP02_SHORT_FRAMES.short02,
  short03: EP02_SHORT_FRAMES.short03,
};

export { Ep02LongDoc };
export const Ep02Short01: React.FC = () => <Ep02ShortVertical id="short01" />;
export const Ep02Short02: React.FC = () => <Ep02ShortVertical id="short02" />;
export const Ep02Short03: React.FC = () => <Ep02ShortVertical id="short03" />;
