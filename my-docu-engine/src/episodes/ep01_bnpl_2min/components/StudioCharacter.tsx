import React from "react";
import { useCurrentFrame } from "remotion";
import { EP01_COLORS } from "./ViralCaptions";

export type CharacterMood = "neutral" | "surprised" | "stressed" | "thinking" | "relieved";
export type CharacterProp = "none" | "groceries" | "phone" | "bills";

/** Pure-code 2D editorial cartoon character rig with:
 *  - breathing sin() idle motion
 *  - natural periodic blinking
 *  - expressive eyebrows, mouth, head tilt & arms matched to scene emotion
 *  - narrative props (grocery bag, smartphone checkout, stacked bills)
 */
export const StudioCharacter: React.FC<{
  mood: CharacterMood;
  prop?: CharacterProp;
  scale?: number;
  shirtColor?: string;
}> = ({ mood, prop = "none", scale = 1, shirtColor = "#243447" }) => {
  const frame = useCurrentFrame();
  const breathY = Math.sin(frame * 0.08) * 3.5;
  const blink = (frame % 95) >= 90 && (frame % 95) <= 93;
  const headTilt =
    mood === "thinking"
      ? -6 + Math.sin(frame * 0.04) * 2
      : mood === "stressed"
        ? Math.sin(frame * 0.25) * 1.6
        : mood === "surprised"
          ? -3
          : Math.sin(frame * 0.03) * 1.5;

  const armRaise =
    mood === "surprised" ? -28 : mood === "stressed" ? -22 : mood === "relieved" ? -12 : 0;

  return (
    <svg
      viewBox="0 0 360 440"
      width={360 * scale}
      height={440 * scale}
      style={{ overflow: "visible", filter: "drop-shadow(0 22px 34px rgba(0,0,0,0.48))" }}
    >
      {/* Subtle floor shadow */}
      <ellipse cx="180" cy="412" rx="92" ry="16" fill="rgba(0,0,0,0.42)" />

      {/* Legs */}
      <rect x="136" y="308" width="32" height="96" rx="14" fill="#171C24" />
      <rect x="192" y="308" width="32" height="96" rx="14" fill="#171C24" />
      {/* Shoes */}
      <ellipse cx="150" cy="404" rx="26" ry="10" fill="#0B0D12" />
      <ellipse cx="212" cy="404" rx="26" ry="10" fill="#0B0D12" />

      {/* Torso group with breathing */}
      <g transform={`translate(0, ${breathY})`}>
        {/* Shoulders & sweater */}
        <path
          d="M 104 205 Q 106 168 180 168 Q 254 168 256 205 L 246 318 L 114 318 Z"
          fill={shirtColor}
          stroke="#0B0D12"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Collar highlight */}
        <path d="M 152 170 Q 180 198 208 170" fill="none" stroke={EP01_COLORS.amber} strokeWidth="5" strokeLinecap="round" />

        {/* Left Arm */}
        <g transform={`rotate(${armRaise} 112 204)`}>
          <path
            d="M 112 202 Q 74 238 82 288"
            fill="none"
            stroke={shirtColor}
            strokeWidth="26"
            strokeLinecap="round"
          />
          <circle cx="84" cy="292" r="15" fill="#EAC096" stroke="#0B0D12" strokeWidth="4" />
        </g>

        {/* Right Arm + Prop */}
        <g transform={`rotate(${-armRaise * 0.5} 248 204)`}>
          <path
            d="M 248 202 Q 286 236 278 278"
            fill="none"
            stroke={shirtColor}
            strokeWidth="26"
            strokeLinecap="round"
          />
          <circle cx="276" cy="282" r="15" fill="#EAC096" stroke="#0B0D12" strokeWidth="4" />
        </g>

        {/* Neck */}
        <rect x="164" y="138" width="32" height="36" rx="12" fill="#E0B084" />

        {/* Head */}
        <g transform={`rotate(${headTilt} 180 112)`}>
          <circle cx="180" cy="108" r="56" fill="#EAC096" stroke="#0B0D12" strokeWidth="5" />
          {/* Ears */}
          <circle cx="122" cy="112" r="12" fill="#E0B084" stroke="#0B0D12" strokeWidth="4" />
          <circle cx="238" cy="112" r="12" fill="#E0B084" stroke="#0B0D12" strokeWidth="4" />
          {/* Hair (clean editorial silhouette) */}
          <path
            d="M 122 104 Q 124 44 182 44 Q 238 44 238 102 Q 222 72 184 74 Q 144 74 122 104 Z"
            fill="#1D1B1A"
          />

          {/* Eyes */}
          {blink ? (
            <>
              <line x1="152" y1="108" x2="168" y2="108" stroke="#0B0D12" strokeWidth="5" strokeLinecap="round" />
              <line x1="192" y1="108" x2="208" y2="108" stroke="#0B0D12" strokeWidth="5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="160" cy="108" r={mood === "surprised" ? 7.5 : 5.5} fill="#0B0D12" />
              <circle cx="200" cy="108" r={mood === "surprised" ? 7.5 : 5.5} fill="#0B0D12" />
              <circle cx="162" cy="106" r="1.8" fill="#FFFFFF" />
              <circle cx="202" cy="106" r="1.8" fill="#FFFFFF" />
            </>
          )}

          {/* Eyebrows matched to mood */}
          {mood === "stressed" ? (
            <>
              <line x1="146" y1="88" x2="170" y2="95" stroke="#1D1B1A" strokeWidth="5" strokeLinecap="round" />
              <line x1="214" y1="88" x2="190" y2="95" stroke="#1D1B1A" strokeWidth="5" strokeLinecap="round" />
            </>
          ) : mood === "surprised" ? (
            <>
              <path d="M 146 86 Q 160 76 172 86" fill="none" stroke="#1D1B1A" strokeWidth="5" strokeLinecap="round" />
              <path d="M 188 86 Q 200 76 214 86" fill="none" stroke="#1D1B1A" strokeWidth="5" strokeLinecap="round" />
            </>
          ) : mood === "thinking" ? (
            <>
              <line x1="148" y1="90" x2="172" y2="92" stroke="#1D1B1A" strokeWidth="5" strokeLinecap="round" />
              <path d="M 188 88 Q 200 80 214 86" fill="none" stroke="#1D1B1A" strokeWidth="5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <line x1="148" y1="92" x2="170" y2="90" stroke="#1D1B1A" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="190" y1="90" x2="212" y2="92" stroke="#1D1B1A" strokeWidth="4.5" strokeLinecap="round" />
            </>
          )}

          {/* Mouth */}
          {mood === "surprised" ? (
            <ellipse cx="180" cy="136" rx="11" ry="13" fill="#2A1215" stroke="#0B0D12" strokeWidth="3" />
          ) : mood === "stressed" ? (
            <path d="M 164 139 Q 180 126 196 139" fill="none" stroke="#0B0D12" strokeWidth="5" strokeLinecap="round" />
          ) : mood === "relieved" ? (
            <path d="M 164 131 Q 180 146 196 131" fill="none" stroke="#0B0D12" strokeWidth="5" strokeLinecap="round" />
          ) : mood === "thinking" ? (
            <line x1="168" y1="135" x2="192" y2="132" stroke="#0B0D12" strokeWidth="5" strokeLinecap="round" />
          ) : (
            <path d="M 166 133 Q 180 141 194 133" fill="none" stroke="#0B0D12" strokeWidth="4.5" strokeLinecap="round" />
          )}

          {/* Sweat drop when stressed */}
          {mood === "stressed" && (
            <path
              d="M 226 84 Q 236 102 226 108 Q 216 102 226 84 Z"
              fill={EP01_COLORS.teal}
              opacity={0.85}
            />
          )}
        </g>

        {/* Narrative Props */}
        {prop === "groceries" && (
          <g transform="translate(26, 250) rotate(-6)">
            <rect x="0" y="22" width="76" height="84" rx="6" fill="#C99A63" stroke="#0B0D12" strokeWidth="4" />
            {/* Baguette & greens */}
            <ellipse cx="24" cy="18" rx="10" ry="22" fill="#D9A05B" stroke="#0B0D12" strokeWidth="3" transform="rotate(-12 24 18)" />
            <circle cx="52" cy="16" r="16" fill="#529B6B" stroke="#0B0D12" strokeWidth="3" />
            <text x="38" y="72" textAnchor="middle" fill="#121316" fontWeight="900" fontSize="22" fontFamily="sans-serif">
              $100
            </text>
          </g>
        )}

        {prop === "phone" && (
          <g transform="translate(268, 224) rotate(8)">
            <rect x="0" y="0" width="52" height="88" rx="10" fill="#11161F" stroke={EP01_COLORS.amber} strokeWidth="3" />
            <rect x="6" y="10" width="40" height="58" rx="4" fill="#1C2536" />
            <rect x="10" y="34" width="32" height="18" rx="4" fill={EP01_COLORS.crimson} />
            <text x="26" y="47" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="800" fontFamily="sans-serif">
              4x$25
            </text>
          </g>
        )}

        {prop === "bills" && (
          <g transform="translate(260, 240) rotate(10)">
            <rect x="0" y="12" width="66" height="44" rx="4" fill={EP01_COLORS.paper} stroke="#0B0D12" strokeWidth="3" />
            <rect x="8" y="0" width="66" height="44" rx="4" fill={EP01_COLORS.paper} stroke={EP01_COLORS.crimson} strokeWidth="3" />
            <text x="41" y="27" textAnchor="middle" fill={EP01_COLORS.crimson} fontSize="14" fontWeight="900" fontFamily="sans-serif">
              LATE!
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};
