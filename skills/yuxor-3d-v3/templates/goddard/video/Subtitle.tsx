// Single-line film subtitles for yuxor-3d-v3 projects (Turkish by default).
// Usage: <SubtitleTrack words={WORDS} /> inside the composition's AbsoluteFill, ABOVE the 3D canvas.
// words: [{ w: string; s: number; e: number; beat: number }]  (seconds; beat = script line)
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame } from "remotion";

export type SubWord = { w: string; s: number; e: number; beat: number };

/** split a line into single-line chunks (<= max chars), preferring breaks after , : ; */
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

export const SubtitleTrack: React.FC<{ words: SubWord[]; fps?: number }> = ({ words, fps = 30 }) => {
  const props = getInputProps() as { subs?: boolean };
  if (props.subs === false) return null;
  const f = useCurrentFrame();
  const t = f / fps;
  const beats = new Map<number, SubWord[]>();
  for (const w of words) {
    const a = beats.get(w.beat) ?? [];
    a.push(w);
    beats.set(w.beat, a);
  }
  const lines = [...beats.entries()].sort((a, b) => a[0] - b[0]);
  let li = -1;
  for (let i = 0; i < lines.length; i++) if (t >= lines[i][1][0].s - 0.06) li = i;
  if (li < 0) return null;
  const [beat, ws] = lines[li];
  const start = ws[0].s;
  const end = li + 1 < lines.length ? lines[li + 1][1][0].s - 0.12 : ws[ws.length - 1].e + 0.9;
  if (t > end) return null;
  const text = ws.map((w) => w.w).join(" ");
  const chunks = chunkLine(text);
  const total = chunks.reduce((a, c) => a + c.length, 0);
  let u = Math.max(0, Math.min(0.999, (t - start) / Math.max(0.4, end - start)));
  let acc = 0, pick = chunks[chunks.length - 1];
  for (const c of chunks) {
    const w = c.length / total;
    if (u < acc + w) { pick = c; break; }
    acc += w;
  }
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 210, pointerEvents: "none" }}>
      <div style={{
        whiteSpace: "nowrap", fontSize: 40, fontWeight: 800, color: "#ffffff",
        fontFamily: "'Liberation Sans', 'DejaVu Sans', sans-serif",
        WebkitTextStroke: "6px #000", paintOrder: "stroke fill",
        textShadow: "0 3px 10px rgba(0,0,0,0.45)",
      }}>
        {pick}
      </div>
    </AbsoluteFill>
  );
};
