import React from 'react';
import { AbsoluteFill, Img, spring, staticFile, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { noise2D } from '@remotion/noise';
import { evolvePath, getLength, getPointAtLength } from '@remotion/paths';
const _clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const DK = { ink: '#14161A', white: '#F5F7FA', yellow: '#FFC83D', red: '#FF3B4E', teal: '#2EC4B6', muted: '#8D99AE', panel: '#121722', fd: '"DejaVu Sans", sans-serif', fm: '"DejaVu Sans Mono", monospace' };
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)' opacity='0.35'/%3E%3C/svg%3E")`;
export const GrainFX: React.FC<{ f: number }> = ({ f }) => {
  const ox = (f * 13) % 180, oy = (f * 19) % 180;
  return (<AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
    {Array.from({ length: 14 }, (_, i) => {
      const x = 50 + (noise2D('dx' + i, f * 0.004, i * 0.3) + 1) * 0.5 * 980;
      const y = 120 + (noise2D('dy' + i, i * 0.4, f * 0.004) + 1) * 0.5 * 1680;
      const sz = 2 + (i % 3) * 1.6, op = 0.08 + (i % 4) * 0.04;
      return <div key={i} style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: '50%', background: i % 3 === 0 ? DK.yellow : '#FFFFFF', opacity: op }} />;
    })}
    <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundPosition: `${ox}px ${oy}px`, opacity: 0.085, mixBlendMode: 'overlay' }} />
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 48%, transparent 46%, rgba(0,0,0,.74))' }} />
  </AbsoluteFill>);
};
export const MindDecodeBadge: React.FC<{ f: number; audioSrc: string; avatarSrc: string | null; accent: string }> = ({ f, audioSrc, avatarSrc, accent }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const ad = useAudioData(staticFile(audioSrc));
  const spec = ad ? visualizeAudio({ fps, frame: f, audioData: ad, numberOfSamples: 16 }) : [];
  const energy = spec.length ? Math.min(1, (spec[0] + spec[1] + spec[2] + spec[3]) * 1.65) : 0;
  const intro = f < 22 ? 1.15 - 0.15 * _clamp(f / 22, 0, 1) : 1;
  const outro = f >= durationInFrames - 78 && f < durationInFrames - 18 ? 1.07 : 1;
  return (<div style={{ position: 'absolute', top: 148, left: 52, display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${intro * outro})`, transformOrigin: 'left center', pointerEvents: 'none' }}>
    <div style={{ position: 'relative', width: 82, height: 82, borderRadius: '50%', background: '#05070B', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', flexShrink: 0, transform: `scale(${1 + energy * 0.085})`, boxShadow: `0 0 ${12 + energy * 28}px ${accent}99, 0 8px 24px rgba(0,0,0,.78)` }}>
      {avatarSrc ? <Img src={staticFile(avatarSrc)} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 50%', filter: `brightness(${1 + energy * 0.2}) contrast(1.06)` }} /> : <span style={{ fontFamily: DK.fd, fontWeight: 800, fontSize: 28, color: DK.yellow }}>MD</span>}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(8,12,20,.86)', border: '1.5px solid rgba(255,255,255,.18)', padding: '10px 18px', borderRadius: 999, boxShadow: '0 10px 30px rgba(0,0,0,.55)' }}>
      <div style={{ width: 10, height: 10, borderRadius: '50%', background: DK.red, opacity: 0.5 + energy * 0.5, boxShadow: `0 0 ${6 + energy * 14}px ${DK.red}` }} />
      <span style={{ fontFamily: DK.fm, fontWeight: 800, fontSize: 19, color: DK.white, letterSpacing: '.12em' }}>MIND DECODE</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 22 }}>{[0, 1, 2, 3, 4].map((i) => <div key={i} style={{ width: 3.5, height: 5 + Math.min(17, (spec[i * 2] || 0) * 105), borderRadius: 2, background: i % 2 === 0 ? DK.yellow : DK.teal }} />)}</div>
    </div>
  </div>);
};
export type BarRow = { label: string; valueText: string; pct: number; color: string };
export const MiniBarChart: React.FC<{ f: number; start: number; title: string; subtitle?: string; rows: BarRow[] }> = ({ f, start, title, subtitle, rows }) => {
  const { fps } = useVideoConfig();
  return (<div style={{ width: 820, background: 'rgba(12,17,28,.94)', border: '2px solid #263144', borderRadius: 14, padding: '20px 26px', boxShadow: '0 18px 50px rgba(0,0,0,.62)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}><div style={{ fontFamily: DK.fm, fontSize: 18, color: DK.muted, letterSpacing: '.18em' }}>{title}</div>{subtitle && <div style={{ fontFamily: DK.fm, fontSize: 15, color: DK.yellow, letterSpacing: '.08em' }}>{subtitle}</div>}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{rows.map((r, i) => {
      const s = spring({ frame: Math.max(0, f - start - i * 8), fps, config: { damping: 15, stiffness: 140 } });
      return (<div key={r.label}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: DK.fm, fontSize: 20, color: DK.white, marginBottom: 6 }}><span>{r.label}</span><span style={{ color: r.color, fontWeight: 800 }}>{r.valueText}</span></div>
        <div style={{ width: '100%', height: 14, background: '#1A2232', borderRadius: 8, overflow: 'hidden' }}><div style={{ width: `${r.pct * s}%`, height: '100%', background: r.color, borderRadius: 8 }} /></div>
      </div>);
    })}</div>
  </div>);
};
export const LineChartCard: React.FC<{ f: number; start: number; title: string; pts: number[]; color?: string }> = ({ f, start, title, pts, color = DK.yellow }) => {
  if (pts.length < 2) return null;
  const max = Math.max(...pts), min = Math.min(...pts), span = Math.max(1, max - min);
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${(40 + (i / (pts.length - 1)) * 680).toFixed(1)} ${(200 - ((v - min) / span) * 150).toFixed(1)}`).join(' ');
  const prog = _clamp((f - start) / 45, 0, 1);
  const ev = evolvePath(prog, d);
  return (<div style={{ width: 820, background: DK.panel, border: '2px solid #263144', borderRadius: 16, padding: '22px 26px' }}>
    <div style={{ fontFamily: DK.fm, fontSize: 20, color: DK.muted, letterSpacing: '.2em', marginBottom: 10 }}>{title}</div>
    <svg viewBox="0 0 760 230" width="768" height="220"><path d="M40 200 H720 M40 125 H720 M40 50 H720" stroke="#263144" strokeWidth="2" strokeDasharray="6 8" /><path d={d} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} /></svg>
  </div>);
};
export const DocuMap: React.FC<{ f: number; start: number }> = ({ f, start }) => {
  const t = f - start, prog = _clamp((t - 14) / 54, 0, 1), p = 1 + Math.sin(t * 0.28) * 0.16;
  const routeD = 'M 285 222 Q 435 280 564 345', ev = evolvePath(prog, routeD), len = getLength(routeD);
  const pt = len > 0 ? getPointAtLength(routeD, _clamp(len * prog, 0.1, len - 0.1)) : null;
  const indiaD = 'M285 85 L345 95 L365 130 L335 180 L370 210 L445 250 L515 260 L528 240 L542 260 L580 250 L650 232 L690 255 L675 295 L645 315 L635 365 L612 345 L598 308 L565 300 L525 392 L490 445 L418 515 L380 610 L335 650 L300 600 L270 520 L252 470 L230 405 L195 382 L155 378 L145 340 L170 325 L140 298 L165 275 L195 250 L225 210 L240 165 L232 125 L262 102 Z';
  const bdD = 'M532 294 L564 296 L595 310 L608 358 L600 398 L580 382 L555 392 L528 376 L524 335 Z';
  return (<div style={{ width: 920, height: 760, borderRadius: 20, background: 'radial-gradient(circle at 50% 45%,#0E1A2C,#070C16 75%)', border: '2px solid #2A3446', position: 'relative', overflow: 'hidden', boxShadow: '0 24px 70px rgba(0,0,0,.7)' }}>
    <svg viewBox="0 0 920 760" width="920" height="760">
      <path d="M0 190 H920 M0 380 H920 M0 570 H920 M230 0 V760 M460 0 V760 M690 0 V760" stroke="#2EC4B618" strokeWidth="1.5" strokeDasharray="6 10" />
      <circle cx="564" cy="345" r={70 + (t % 45) * 2.2} fill="none" stroke={DK.red} strokeWidth="2" opacity={Math.max(0, 0.55 - (t % 45) / 80)} />
      <path d={indiaD} fill="#17243A" stroke="#58739A" strokeWidth="3"
        strokeLinejoin="round" />
      <path d="M392 655 L412 670 L405 705 L385 702 Z" fill="#17243A"
        stroke="#4A6282" strokeWidth="2" />
      <path d={bdD} fill={t > 42 ? '#4D1924' : '#26344B'} stroke={DK.red}
        strokeWidth="4" strokeLinejoin="round" />
      <path d={routeD} fill="none" stroke={DK.yellow} strokeWidth="6"
        strokeLinecap="round" strokeDasharray={ev.strokeDasharray}
        strokeDashoffset={ev.strokeDashoffset} />
      <circle cx="285" cy="222" r={10 * p} fill={DK.teal} />
      <circle cx="564" cy="345" r={12 * p} fill={DK.red} />
      {prog > 0.04 && pt && <circle cx={pt.x} cy={pt.y} r="9"
        fill={DK.yellow} stroke="#070C16" strokeWidth="3" />}
      <line x1="596" y1="376" x2="628" y2="414"
        stroke={DK.yellow} strokeWidth="2.5" />
      <text x="266" y="228" textAnchor="end" fill={DK.white}
        fontFamily={DK.fm} fontSize="22" fontWeight="800">NEW DELHI</text>
      <text x="634" y="422" fill={DK.yellow} fontFamily={DK.fd}
        fontSize="30" fontWeight="800">EAST WING</text>
      <text x="634" y="452" fill="#CBD5E1" fontFamily={DK.fm}
        fontSize="18" fontWeight="700">DHAKA - 1971</text>
      <text x="478" y="548" fill={DK.muted} fontFamily={DK.fm}
        fontSize="21" letterSpacing="2">BAY OF BENGAL</text>
      <text x="92" y="512" fill={DK.muted} fontFamily={DK.fm}
        fontSize="18" opacity=".7">ARABIAN SEA</text>
    </svg>
    <div style={{ position: 'absolute', bottom: 26, left: 28,
      right: 28, display: 'flex', justifyContent: 'space-between',
      fontFamily: DK.fm, fontSize: 21, color: DK.white,
      background: 'rgba(6,9,15,.94)', padding: '13px 22px',
      borderRadius: 10, borderLeft: '6px solid ' + DK.red }}>
      <span>BORDER RE-DRAWN</span>
      <span style={{ color: DK.yellow }}>16 DEC 1971</span>
    </div></div>);
};
