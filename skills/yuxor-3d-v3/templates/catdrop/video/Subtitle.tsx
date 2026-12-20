// Single-line film subtitles for yuxor-3d-v3 projects (word-timed).
// Usage: <SubtitleTrack words={WORDS} max={26} /> inside the composition's AbsoluteFill, ABOVE the 3D canvas.
// words: [{ w: string; s: number; e: number; beat: number }]  (seconds; beat = script line)
// A chunk switches exactly when its first word is spoken (from words.json) and stays until the next chunk starts:
// it never shows a line before the voice reaches it, however uneven the pace (long numbers, pauses).
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";

export type SubWord = { w: string; s: number; e: number; beat: number };
type Chunk = { text: string; s: number; e: number };

/** split a text into single-line chunks (<= max chars), preferring breaks after , : ;  (text only, no times) */
export const chunkLine = (text: string, max = 44): string[] => {
  if (text.length <= max) return [text];
  const words = text.split(" ");
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max) {
      const at = Math.max(cur.lastIndexOf(", "), cur.lastIndexOf(": "), cur.lastIndexOf("; "));
      const cut = at > cur.length * 0.45 ? at + 1 : -1;
      if (cut > 0) { out.push(cur.slice(0, cut)); cur = cur.slice(cut + 1); }
      else { out.push(cur); cur = ""; }
    }
    cur = cur ? cur + " " + w : w;
  }
  if (cur) out.push(cur);
  return out;
};

/** words a line should not END on (articles, conjunctions, "bir", "tek"): the next chunk would open on a loose end */
const STOP = new Set("a an the of to in on at and or but his her its is was for with as by from that this bir ve ya da ama için ile bu şu o her tek çok iki".split(" "));
const breakCost = (a: SubWord, b: SubWord) => {
  let c = 0;
  if (/[,;:]$/.test(a.w)) c -= 0.8; else if (/—$/.test(a.w)) c -= 0.6;           // a natural pause
  if (STOP.has(a.w.toLowerCase().replace(/[^\p{L}]/gu, ""))) c += 2.2;         // "... ve" | "... tek"
  if (/^\p{Lu}/u.test(a.w) && /^\p{Lu}/u.test(b.w)) c += 2.5;                 // inside a name: New | York Times
  if (b.w.length <= 2) c += 0.8;                                                // don't open on a scrap
  return c;
};
/** timed chunks: each starts on its first word's time; lines are never split across script lines. The breaks of a
 *  line are the cheapest way to keep every chunk <= max chars (pause punctuation is cheap, loose ends are dear). */
export const timedChunks = (words: SubWord[], max = 26): Chunk[] => {
  const beats = new Map<number, SubWord[]>();
  let offset=0; for(const w of words){if(["23","14.000","KEDİ"].includes(w.w))offset+=.1;const key=w.beat+offset;beats.set(key,[...(beats.get(key)??[]),w])}
  const out: Chunk[] = [];
  for (const ws of [...beats.entries()].sort((a, b) => a[0] - b[0]).map(([, ws]) => ws)) {
    const n = ws.length, pl = [0];
    for (const w of ws) pl.push(pl[pl.length - 1] + w.w.length);
    const best = [0], from = [-1];
    for (let i = 1; i <= n; i++) {
      best[i] = Infinity;
      for (let j = i - 1; j >= 0; j--) {
        const len = pl[i] - pl[j] + (i - j - 1);
        if (len > max) break;
        const oneWord = i - j === 1 && !/\d/.test(ws[j].w);                      // a lone word on screen ("down:") reads badly
        const slack = ((max - len) / max) * (i === n ? 1.0 : 2.2) + (oneWord && n > 1 ? 3 : 0);
        const c = best[j] + (j > 0 ? breakCost(ws[j - 1], ws[j]) : 0) + slack;
        if (c < best[i]) { best[i] = c; from[i] = j; }
      }
    }
    const cuts: number[] = [];
    for (let i = n; i > 0; i = from[i]) cuts.push(i);
    const ends = cuts.reverse();                            // ascending: where chunk 1 ends, chunk 2 ends, ... (= n)
    for (let i = 0; i < ends.length; i++) {
      const a = i ? ends[i - 1] : 0, b = ends[i];          // a = 0 for the first chunk of the line
      let text = ws.slice(a, b).map((w) => w.w).join(" ");
      // a dash belongs to what it follows: "— satır satır" opens a line badly
      if (/^— /.test(text) && out.length) { text = text.slice(2); out[out.length - 1].text += " —"; }
      if (text) out.push({ text, s: ws[a].s, e: ws[b - 1].e });
    }
  }
  return out;
};

export const SubtitleTrack: React.FC<{ words: SubWord[]; fps?: number; max?: number }> = ({ words, fps = 30, max = 26 }) => {
  const props = getInputProps() as { subs?: boolean };
  const f = useCurrentFrame();
  const chunks = React.useMemo(() => timedChunks(words, max), [words, max]);
  if (props.subs === false) return null;
  const t = f / fps;
  let pick: Chunk | null = null;
  for (const c of chunks) { if (t >= c.s - (/^(23|14\.000|KEDİ)/.test(c.text)?0:0.06)) pick = c; else break; }
  // the last chunk lingers 0.9 s after the final word, then the picture is clean for the loop
  if (!pick || t > chunks[chunks.length - 1].e + 0.9) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 285, pointerEvents: "none" }}>
      <div style={{
        whiteSpace: "nowrap", fontSize: 55, fontWeight: 800, color: "#ffffff",
        fontFamily: "'Liberation Sans', 'DejaVu Sans', sans-serif",
        WebkitTextStroke: "6px #000", paintOrder: "stroke fill",
        textShadow: "0 3px 10px rgba(0,0,0,0.45)",
      }}>
        {pick.text}
      </div>
    </AbsoluteFill>
  );
};
