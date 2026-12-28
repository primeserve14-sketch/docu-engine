/**
 * Word-exact Whisper sync helpers (ZERO hardcoded trigger frames).
 * Every visual reveal, bar fill, stamp slam, and highlighter sweep MUST bind
 * to a real faster-whisper word timestamp (+/- 100ms tolerance).
 */

export type WhisperWord = {
  word: string;
  start: number; // seconds
  end: number;   // seconds
};

export type SyncTriggerRecord = {
  id: string;
  query: string;
  occurrence: number;
  wordStartMs: number;
  visualStartMs: number;
  driftMs: number;
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9$£€%.]+/g, "")
    .trim();

/**
 * Find the exact start timestamp (seconds) of the Nth occurrence of a word
 * or multi-word phrase inside normalized faster-whisper tokens.
 * Throws loudly during dev/build if a phrase is missing so silent drift can never ship!
 */
export function findWordTimeSec(
  words: WhisperWord[],
  query: string,
  occurrence = 1,
  strict = true
): number {
  const tokens = query
    .split(/\s+/)
    .map(norm)
    .filter(Boolean);
  if (tokens.length === 0) {
    throw new Error("findWordTimeSec: empty query");
  }

  let hits = 0;
  for (let i = 0; i <= words.length - tokens.length; i++) {
    let ok = true;
    for (let j = 0; j < tokens.length; j++) {
      if (norm(words[i + j].word) !== tokens[j]) {
        ok = false;
        break;
      }
    }
    if (ok) {
      hits += 1;
      if (hits === occurrence) {
        return words[i].start;
      }
    }
  }

  if (strict) {
    throw new Error(
      `[sync.ts] Word/phrase "${query}" (occurrence #${occurrence}) not found in Whisper transcript!`
    );
  }
  return 0;
}

/**
 * Convert a Whisper word/phrase match directly into an integer frame index.
 * Optional offsetMs is clamped to [-100, +100]ms by default so visuals can never drift prematurely.
 */
export function wordFrame(
  words: WhisperWord[],
  query: string,
  occurrence = 1,
  fps = 30,
  offsetMs = 0
): number {
  const clampedOffset = Math.max(-100, Math.min(100, offsetMs));
  const sec = findWordTimeSec(words, query, occurrence, true);
  return Math.max(0, Math.round((sec + clampedOffset / 1000) * fps));
}

/**
 * Build a declarative sync manifest for `scripts/qa_gate.py --sync-manifest`.
 * Verifies every visual cue stays within +/- 100ms (QA auto-fails above 150ms).
 */
export function buildSyncManifest(
  words: WhisperWord[],
  specs: Array<{
    id: string;
    query: string;
    occurrence?: number;
    visualFrame: number;
    fps?: number;
  }>
): { maxAllowedDriftMs: number; triggers: SyncTriggerRecord[] } {
  const triggers: SyncTriggerRecord[] = specs.map((s) => {
    const fps = s.fps ?? 30;
    const occ = s.occurrence ?? 1;
    const wordStartMs = Math.round(findWordTimeSec(words, s.query, occ, true) * 1000);
    const visualStartMs = Math.round((s.visualFrame / fps) * 1000);
    return {
      id: s.id,
      query: s.query,
      occurrence: occ,
      wordStartMs,
      visualStartMs,
      driftMs: visualStartMs - wordStartMs,
    };
  });
  return { maxAllowedDriftMs: 150, triggers };
}
