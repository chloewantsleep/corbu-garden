"use client";

// The garden: a pixel meadow (160 × 90 units, one unit per pixel of the sprites) where Corbu walks in and meets
// whoever the reading brings. CorbuChat.jsx puts it on top of the instant-message window; BotPage.jsx uses the
// sprites for the wizard's encounter cards. Replies are cut into beats (a scene caption in italics, or one
// speaker's line) and the current beat is shown as a speech bubble over its speaker.

import { useEffect, useState } from "react";

// ---- Pixels -----------------------------------------------------------------------------------------------

export function Pixels({ rows, colors }) {
  return rows.flatMap((row, y) => [...row].map((cell, x) => (cell === "." || !colors[cell]) ? null
    : <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={colors[cell]} />));
}

// Corbu, a brown tabby, lying down: a head, `length` copies of the striped middle, then the back half and tail.
// k outline, c coat, d stripes, w muzzle and chest, e eyes, p nose.
const HEAD = [".k....k.", "kck..kck", "kcckkcck", "kcdcdcck", "kceccecc", "kceccecc", "kcwpwccc", ".kwwwccc", ".kcwccdc", "kccccccc", "kkkkkkkk"];
const MIDDLE = ["..", "..", "..", "kk", "cd", "cd", "cc", "cd", "cd", "cc", "kk"];
const BACK = [".......", ".......", ".......", "kk.....", "cck....", "dcck...", "ccck...", "cdck...", "ccckkkk", "cccdcdk", "kkkkkk."];
export const CAT_COLORS = { k: "#1a1208", c: "#9a6a3a", d: "#4a3020", w: "#dcc196", e: "#a6c23a", p: "#d98a8a" };
export const catRows = (length) => HEAD.map((head, y) => head + MIDDLE[y].repeat(length) + BACK[y]);

export function Corbu({ length, size = 4, fit = false }) {
  const rows = catRows(length);
  return (
    <svg className="w98-cat" viewBox={`0 0 ${rows[0].length} ${rows.length}`} width={fit ? "100%" : rows[0].length * size} height={fit ? undefined : rows.length * size}
      shapeRendering="crispEdges" role="img" aria-label={`Corbu, a brown tabby cat, ${length} stripes long`}>
      <Pixels rows={rows} colors={CAT_COLORS} />
    </svg>
  );
}

// ---- Who Corbu meets: one per knowledge pack ----------------------------------------------------------------

const SOCRATES = [
  "....kkkk....", "...kssssk...", "..kssssssk..", "..ksesseSk..", "..ksssssSk..", "..kgsSSsgk..", "..kgggggGk..", "...kgggGk...",
  "..kkkggkkk..", ".kwwwwwvvwk.", "kswwwwwvwwsk", "kswwwwvwwwsk", "ksswwwvwwssk", ".kkwwvwwwkk.", "..kwwvwwwk..", "..kwvwwwwk..",
  "..kvwwwwvk..", "..kwwwwwvk..", "..kwwwwwvk..", "..kkskkskk..", "...ksk.ksk..", "..kkskkkskk.",
];
const CONFUCIUS = [
  "...kttttk...", "..kttttttk..", "...kkttkk...", "...kssssk...", "..ksesseSk..", "..ksssssSk..", "..kbsSSsbk..", "..kbbbbbbk..",
  "...kbbbbk...", "..kkrbbrkk..", ".krrrrbrrrk.", "krrrrrRrrrrk", "krrryyyyrrrk", "kssrrrRrrssk", ".kkrrrRrrkk.", "..krrrRrrk..",
  "..krrrRrrk..", "..krrRrrrk..", "..krRrrrrk..", "..kRrrrrRk..", "..kkkkkkkk..", "..kk....kk..",
];
const CREATURE = [
  "..khhhhhk...", ".khhhhhhhk..", "khhcccchhhk.", "khccccccChk.", "khceccceChk.", "khccccccChk.", "khcCcccCChk.", ".khcllccCk..",
  "..kccccCk...", "...kccck....", ".kknnnnnkk..", "knnnnnnnnNk.", "knnnnnnnnNNk", "knnnnnnnnnNk", "kcnnnnnnnNck", "kcnnnnnnnNck",
  "kckknnnnNkck", "kk.knnnnNkk.", "...kppppPk..", "...kppkpPk..", "...kppkpPk..", "...kppkpPk..", "...kppkpPk..", "...kppkpPk..",
  "..kkkkkkkkk.", "..kkkk.kkkk.",
];
const WANDERER = [
  "...kkkkk...t", "..kooooook.t", ".koossssOk.t", ".kosesseOk.t", ".kossssSOk.t", ".koswwwsOk.t", "..kowwwOk..t", "..kkowOkk..t",
  ".koooooOOk.t", "kooooooOoosk", "kooooooOookt", "ksooooOooo.t", ".kooooOook.t", ".kooooOook.t", ".koooOoook.t", ".kooOooook.t",
  ".koOoooooOkt", ".kOooooooOkt", ".kooooooooOk", ".kkkkkkkkkkt", "..kk...kk..t", "..kk...kk..t",
];
// The passerby: you, with long hair, in a crimson Harvard sweatshirt (white H) and a pleated skirt.
const PASSERBY = [
  "...kkkkk....", "..khhhhhk...", ".khhhhhhhk..", ".khsssshhk..", ".khseseshk..", ".khsssssShk.", ".khhsSSshhk.", ".khhkssk.hk.",
  "khhkrrrrkhhk", "khkrrrrrrRkk", "krrrwrrwrRrk", "krrrwwwwrRrk", "ksrrwrrwrRsk", "ksrrrrrrrRsk", ".kkrrrrrRkk.", "..kggggggk..",
  ".kgggGgggGk.", ".kggGggGggk.", "...ksk.ksk..", "...ksk.ksk..", "..kbbk.kbbk.", "..kkkk.kkkk.",
];
const SKIN = { k: "#1a1208", s: "#e0a878", S: "#b97f52", e: "#1a1208" };
const YOU_COLORS = { ...SKIN, h: "#2a1a10", r: "#a51c30", R: "#7a1424", w: "#fff", g: "#3a3a44", G: "#26262e", b: "#1a1208" };

export const ENCOUNTERS = {
  phaedrus: {
    speaker: "Socrates", reading: "Plato, Phaedrus", place: "under the plane tree by the Ilissus",
    who: "Socrates, barefoot and out of the city for once, resting under the plane tree by the Ilissus while the cicadas sing",
    sprite: SOCRATES, colors: { ...SKIN, g: "#c8c8c0", G: "#8a8a82", w: "#f4f1e6", v: "#c9c3ad" },
  },
  analects: {
    speaker: "Confucius", reading: "The Analects", place: "by the apricot altar",
    who: "Confucius, the Master, resting by the apricot altar where he teaches, a disciple or two not far off",
    sprite: CONFUCIUS, colors: { ...SKIN, t: "#16161e", b: "#1d1a18", r: "#8e3b2e", R: "#5e2219", y: "#d9b44a" },
  },
  frankenstein: {
    speaker: "The Creature", reading: "Shelley, Frankenstein", place: "at the edge of the woods",
    who: "the Creature from Frankenstein, enormous and gentle, keeping to the edge of the woods at dusk",
    sprite: CREATURE, colors: { k: "#0d0d10", h: "#111114", c: "#d6c46e", C: "#a8963f", e: "#1a1208", l: "#6b2f2f", n: "#3b3f4a", N: "#262932", p: "#4a3b2c", P: "#30261c" },
  },
  none: {
    speaker: "The Wanderer", reading: "No reading", place: "by a big rock",
    who: "a wandering philosopher with one odd habit (you invent both)",
    sprite: WANDERER, colors: { ...SKIN, o: "#7a5a3a", O: "#5a3f26", w: "#e9e4d4", t: "#8a6a3a" },
  },
};
export const meetFor = (pack) => ENCOUNTERS[pack] ?? ENCOUNTERS.none;

export function Figure({ pack, size = 3 }) {
  const { sprite, colors, speaker } = meetFor(pack);
  return (
    <svg viewBox={`0 0 12 ${sprite.length}`} width={12 * size} height={sprite.length * size} shapeRendering="crispEdges" role="img" aria-label={speaker}>
      <Pixels rows={sprite} colors={colors} />
    </svg>
  );
}

// ---- The backdrops ---------------------------------------------------------------------------------------

const R = ({ x, y, w, h, c }) => <rect x={x} y={y} width={w} height={h} fill={c} />;

function Sky({ dusk }) {
  const bands = dusk ? ["#3d4a7a", "#5d5f8e", "#8c6f8e", "#c98f84"] : ["#6fb8ea", "#8cc8f0", "#a9d6f4", "#c6e4f7"];
  return (
    <>
      {bands.map((c, i) => <R key={c} x={0} y={i * 16} w={160} h={16} c={c} />)}
      {dusk
        ? <><R x={22} y={8} w={6} h={6} c="#f3ecc8" /><R x={21} y={9} w={8} h={4} c="#f3ecc8" /><R x={24} y={9} w={3} h={3} c="#d9d2ae" /></>
        : <><R x={18} y={7} w={8} h={8} c="#ffe066" /><R x={17} y={8} w={10} h={6} c="#ffe066" /><R x={19} y={6} w={6} h={10} c="#ffe066" /></>}
      {!dusk && [[48, 10], [92, 6], [130, 14]].map(([x, y]) => (
        <g key={x}><R x={x} y={y} w={14} h={3} c="#fff" /><R x={x + 3} y={y - 2} w={7} h={2} c="#fff" /><R x={x + 2} y={y + 3} w={11} h={1} c="#e4f1fa" /></g>
      ))}
    </>
  );
}

function Ground({ dusk }) {
  const [hill, grass, dark, light] = dusk ? ["#3c5a3a", "#4a6e3c", "#38552e", "#5c8048"] : ["#6dbb4a", "#5aa83c", "#4a9030", "#7cc45a"];
  const flowers = dusk ? [] : [[12, 70, "#fff"], [30, 84, "#ffd23f"], [52, 74, "#f06292"], [70, 86, "#fff"], [88, 72, "#ffd23f"], [140, 88, "#f06292"], [6, 86, "#ffd23f"]];
  return (
    <>
      <R x={0} y={54} w={60} h={10} c={hill} /><R x={10} y={51} w={36} h={4} c={hill} /><R x={90} y={56} w={70} h={8} c={hill} /><R x={104} y={53} w={40} h={4} c={hill} />
      <R x={0} y={62} w={160} h={28} c={grass} />
      {Array.from({ length: 14 }, (_, i) => <R key={i} x={(i * 23) % 157} y={64 + ((i * 7) % 24)} w={1} h={2} c={i % 2 ? dark : light} />)}
      {flowers.map(([x, y, c]) => <g key={`${x}-${y}`}><R x={x} y={y} w={1} h={1} c={c} /><R x={x} y={y + 1} w={1} h={1} c={dark} /></g>)}
    </>
  );
}

function Backdrop({ pack }) {
  if (pack === "phaedrus") return (
    <>
      <Sky /><Ground />
      {/* The plane tree, and the Ilissus running along the front */}
      <R x={126} y={30} w={6} h={34} c="#7a5638" /><R x={127} y={30} w={2} h={34} c="#9a7454" />
      <R x={110} y={14} w={40} h={18} c="#3f8a2e" /><R x={104} y={20} w={52} h={12} c="#3f8a2e" /><R x={114} y={10} w={30} h={6} c="#4d9c38" /><R x={108} y={28} w={44} h={6} c="#357a26" />
      <R x={116} y={16} w={6} h={3} c="#5cb046" /><R x={136} y={22} w={8} h={3} c="#5cb046" />
      <R x={0} y={84} w={160} h={6} c="#4c8fd6" /><R x={8} y={85} w={6} h={1} c="#a9d3f7" /><R x={44} y={86} w={8} h={1} c="#a9d3f7" /><R x={96} y={85} w={5} h={1} c="#a9d3f7" /><R x={140} y={86} w={7} h={1} c="#a9d3f7" />
    </>
  );
  if (pack === "analects") return (
    <>
      <Sky /><Ground />
      {/* The apricot altar: a stone platform under a blossoming apricot */}
      <R x={60} y={76} w={100} h={3} c="#c9a66b" /><R x={30} y={82} w={60} h={3} c="#c9a66b" />
      <R x={100} y={74} w={34} h={6} c="#9c968a" /><R x={102} y={73} w={30} h={1} c="#bdb7aa" />
      <R x={140} y={34} w={5} h={30} c="#6b4a32" /><R x={136} y={44} w={4} h={2} c="#6b4a32" />
      <R x={126} y={18} w={30} h={18} c="#f4b6c2" /><R x={122} y={24} w={36} h={10} c="#f4b6c2" /><R x={130} y={14} w={20} h={5} c="#f8cdd6" />
      {[[128, 20], [146, 18], [134, 30], [152, 28], [124, 28]].map(([x, y]) => <R key={x} x={x} y={y} w={2} h={2} c="#e07a92" />)}
      {[[96, 50], [110, 60], [88, 66]].map(([x, y]) => <R key={x} x={x} y={y} w={1} h={1} c="#f4b6c2" />)}
    </>
  );
  if (pack === "frankenstein") return (
    <>
      <Sky dusk /><Ground dusk />
      {/* The edge of the woods */}
      {[[124, 22], [138, 14], [150, 26], [112, 34]].map(([x, top]) => (
        <g key={x}>{Array.from({ length: 6 }, (_, i) => <R key={i} x={x - i * 2} y={top + i * 6} w={4 + i * 4} h={6} c={i % 2 ? "#1c3a26" : "#22452e"} />)}<R x={x} y={top + 36} w={4} h={64 - top - 36} c="#2a1e14" /></g>
      ))}
    </>
  );
  return (
    <>
      <Sky /><Ground />
      <R x={128} y={66} w={22} h={12} c="#8a8478" /><R x={131} y={63} w={14} h={4} c="#a29c90" /><R x={132} y={64} w={4} h={2} c="#bdb7aa" />
    </>
  );
}

// ---- A reply, cut into beats ------------------------------------------------------------------------------

// The model writes Markdown; the instant message only knew bold and italics. **x** becomes <b>x</b>, *x* <i>x</i>.
export function markup(text) {
  return text.split(/(\*\*.+?\*\*|\*[^*\n]+\*)/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return <b key={i}>{part.slice(2, -2)}</b>;
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <i key={i}>{part.slice(1, -1)}</i>;
    return part;
  });
}

// "> text" lines are choices for what the passerby does next (the dialogue modes end on three of them).
export const parseChoices = (text) => text.split("\n").map((l) => l.trim().match(/^>\s*(.+)$/)?.[1]).filter(Boolean);
export const withoutChoices = (text) => text.split("\n").filter((l) => !/^\s*>/.test(l)).join("\n").trim();

// "**Socrates:** text" is the philosopher's line, "**Corbu:** text" the cat's, "*text*" alone a scene caption;
// anything else (a prophecy, a diary entry, a poem) is Corbu talking, one beat per paragraph. Choices are left out.
// `me` makes plain lines the passerby's instead, for showing what the user said.
export function parseBeats(text, name, speaker, me = false) {
  const beats = [];
  let paragraph = false;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith(">")) { paragraph = false; continue; }
    const m = line.match(/^\*\*([^*:]{1,40}):?\*\*:?\s*(.*)$/);
    const who = m?.[1].trim().toLowerCase();
    if (m && (who === name.toLowerCase() || who === speaker.toLowerCase() || who === "the master")) {
      beats.push({ who: who === name.toLowerCase() ? "cat" : "phil", text: m[2] });
      paragraph = false;
    } else if (/^\*[^*].*\*$/.test(line)) {
      beats.push({ who: "caption", text: line.slice(1, -1) });
      paragraph = false;
    } else if (paragraph) {
      beats[beats.length - 1].text += `\n${line}`;
    } else {
      beats.push({ who: me ? "me" : "cat", text: line });
      paragraph = true;
    }
  }
  return beats;
}

// ---- The scene --------------------------------------------------------------------------------------------

const GROUND = 80;
const PHIL_X = 110;
const YOU_X = 20;

export default function GardenScene({ pack, name, you = "You", length, beats, busy, started, onStart }) {
  const enc = meetFor(pack);
  const L = Math.min(length, 18);
  const catW = 8 + 2 * L + 7;
  const catX = started ? PHIL_X - catW - 6 : -catW - 4;
  const philTop = GROUND - enc.sprite.length;

  const [walking, setWalking] = useState(false);
  useEffect(() => {
    if (!started) return;
    setWalking(true);
    const id = setTimeout(() => setWalking(false), 2400);
    return () => clearTimeout(id);
  }, [started]);

  const [picked, setPicked] = useState(null); // null: follow the newest beat
  useEffect(() => { if (busy) setPicked(null); }, [busy]);
  const at = Math.min(picked ?? beats.length - 1, beats.length - 1);
  const beat = at >= 0 ? beats[at] : null;
  const caption = beats.slice(0, at + 1).findLast((b) => b.who === "caption");
  const line = beat && beat.who !== "caption" ? beat : null;

  const bubbleStyle = line?.who === "phil"
    ? { right: `${((160 - PHIL_X - 14) / 160) * 100}%`, bottom: `${((90 - philTop + 3) / 90) * 100}%` }
    : line?.who === "me"
      ? { left: "2%", bottom: `${((90 - (GROUND + 2 - PASSERBY.length) + 3) / 90) * 100}%` }
      : { left: `${(Math.max(2, catX + 2) / 160) * 100}%`, bottom: `${((90 - (GROUND - 10) + 3) / 90) * 100}%` };

  return (
    <div className={`garden garden-${pack || "none"}`}>
      <svg className="garden-svg" viewBox="0 0 160 90" shapeRendering="crispEdges" role="img" aria-label={`A meadow ${enc.place}. ${enc.speaker} is standing there.${started ? ` ${name} has walked up.` : ""}`}>
        <Backdrop pack={pack} />
        <g style={{ transform: `translate(${PHIL_X}px, ${philTop}px)` }}>
          <g className={`garden-sprite${line?.who === "phil" ? " is-speaking" : ""}`}><Pixels rows={enc.sprite} colors={enc.colors} /></g>
        </g>
        <g className="garden-cat" style={{ transform: `translate(${started ? YOU_X : -16}px, ${GROUND + 2 - PASSERBY.length}px)` }}>
          <g className={`garden-sprite${walking ? " is-walking" : ""}${line?.who === "me" ? " is-speaking" : ""}`}><Pixels rows={PASSERBY} colors={YOU_COLORS} /></g>
        </g>
        <g className="garden-cat" style={{ transform: `translate(${catX}px, ${GROUND - 10}px)` }}>
          <g className={`garden-sprite${walking ? " is-walking" : ""}${line?.who === "cat" ? " is-speaking" : ""}`}>
            {/* The sprite faces left; in the garden Corbu walks right, toward whoever is waiting. */}
            <g transform={`translate(${catW} 0) scale(-1 1)`}><Pixels rows={catRows(L)} colors={CAT_COLORS} /></g>
          </g>
        </g>
      </svg>

      {caption && <p className="garden-caption">{markup(caption.text)}</p>}
      {line && (
        <div className={`garden-bubble is-${line.who}`} style={bubbleStyle} aria-live="polite">
          <b>{line.who === "phil" ? enc.speaker : line.who === "me" ? you : name}</b>
          <span>{markup(line.text)}</span>
        </div>
      )}
      {!started && onStart && <button type="button" className="garden-start" onClick={onStart}>Start the walk</button>}
      {beats.length > 1 && (
        <div className="garden-nav">
          <button type="button" onClick={() => setPicked(Math.max(0, at - 1))} disabled={at <= 0} aria-label="Previous line">◀</button>
          <span>{at + 1}/{beats.length}</span>
          <button type="button" onClick={() => setPicked(Math.min(beats.length - 1, at + 1))} disabled={at >= beats.length - 1} aria-label="Next line">▶</button>
        </div>
      )}
    </div>
  );
}
