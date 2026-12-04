"use client";

// ============================================================================================================
//  Build-a-Bot Wizard, Windows 98 edition.   app/_garden/BotPage.jsx
//
//  The same six choices as the plain form, asked one at a time by an "Add New Hardware"-style wizard on a teal
//  desktop, in the order of a walk: who Corbu meets in the garden (the pack), how much of the book they carry and
//  how they look things up (material, delivery), then what happens when they meet (the mode, which sets the prompt).
//  The cat is Corbu. Finish hands the bot to the garden: no class table, no submission.
// ============================================================================================================

import { useEffect, useMemo, useRef, useState } from "react";
import CorbuChat from "./CorbuChat.jsx";
import { Corbu, ENCOUNTERS, Figure, meetFor } from "./Garden.jsx";
import { TitleButtons, useWindow } from "./useWindow.js";
import "./win98.css";

const STEPS = ["Meet Corbu", "The encounter", "Memory", "The conversation", "Finish"];

// The catalog's labels for these are technical; the wizard tells them as part of the walk.
const MATERIAL = {
  voice: { label: "Just their manner" },
  assigned: { label: "The assigned pages" },
  more: { label: "A longer selection" },
  whole: { label: "The whole book" },
};
const DELIVERY = {
  full: { label: "Knows it by heart" },
  lexical: { label: "Listens for your words" },
  semantic: { label: "Listens for your meaning" },
  agentic: { label: "Looks it up when needed" },
};

// Corbu's properties are part of the bot: every mode's instructions end with this paragraph about the cat.
const MOODS = {
  Sleepy: "keeps yawning, and tries to nap in the middle of things",
  Hungry: "steers every subject, sooner or later, toward dinner",
  Judgmental: "is unimpressed by everyone, and narrows the eyes a lot",
  Zoomies: "cannot sit still, and darts off mid-sentence, then comes back",
  "Loaf mode": "refuses to move from a perfectly tucked loaf, and answers from there",
};
const catPortrait = (n, cat) => [
  `About ${n} today: ${n} is ${cat.length} stripes long${cat.length > 20 ? " (absurdly long, and proud of it)" : cat.length < 5 ? " (small, and touchy about it)" : ""}. ${n}'s mood is ${cat.mood.toLowerCase()}: ${n} ${MOODS[cat.mood]}.`,
  cat.spot.trim() && `${n}'s favorite nap spot is ${cat.spot.trim()}, which comes up whenever it can.`,
  cat.note.trim() && `More about ${n}: ${cat.note.trim()}`,
].filter(Boolean).join(" ");

// What happens when they meet. The chat route only knows the catalog's poem prompts, so each mode names one of them
// as `base` and brings its own instructions, which the chat sends as framingPrompt in that prompt's place. `dialogue` modes are written as speaker lines, which the garden turns into bubbles.
const DIALOGUE_FORMAT = (n, speaker) => `Format: you may open with one line of scene in italics (*the grass, the light, what ${n} is doing*). Then the dialogue, one speaker per line, each line starting with the speaker's name in bold: **${speaker}:** or **${n}:**. Never write lines for the passerby; they speak for themselves. No other formatting.

Then end every reply with exactly three choices for what the passerby might do next, each on its own line starting with "> ": short (under 10 words), in the imperative, and different from each other: one question, one action, one surprise. For example:
> Ask ${speaker} what he means
> Let ${n} chase the butterfly
> Lie down in the grass too`;

const MODES = [
  {
    id: "meadow", base: "haiku", dialogue: true, label: (sp) => `A walk with ${sp}`,
    blurb: (sp, n) => `You, ${n} and ${sp} talk in the meadow, a few lines at a time. Pick what to do next, or type.`,
    opener: (n) => `*${n} sets off across the meadow.*`,
    framing: (n, pack) => {
      const { who, speaker } = meetFor(pack);
      return `You are staging a Socratic dialogue for three in a sunny meadow, played like a text adventure. The three are ${n}, a brown tabby cat, long and lazy; ${who}; and the passerby, who is the user. The passerby is one of the three, not an audience: what they say or do is part of the conversation.

- Keep every reply short: at most one line of scene, then 2 to 4 lines of dialogue in all. Never more. Leave room for the passerby.
- ${speaker} leads in the Socratic way: claims to know little, asks one question at a time, builds on what was just agreed, and lets it lead somewhere, sometimes into a contradiction. ${speaker} turns to the passerby as often as to ${n}, and takes what the passerby says seriously.
- ${n} talks as a cat would: sunbeams, naps, birds, dinner, a deep distrust of water. Short, proud, now and then accidentally profound. ${n} may wander off mid-argument and come back.
- The last line of dialogue always hands the turn to the passerby: a question to them, or a moment where they could act.
- When the passerby does something (chases a butterfly, sits down), show what happens in the scene line, and let the others react.

${DIALOGUE_FORMAT(n, speaker)}
If an instruction about "voice and manner" follows, it is for ${speaker}, not for ${n}.`;
    },
  },
  {
    id: "questioned", base: "haiku", dialogue: true, label: (sp) => `${sp} questions you`,
    blurb: (sp, n) => `${n} leads you to ${sp}, who turns the questions on you. ${n} heckles.`,
    opener: (n) => `*${n} leads me through the tall grass and sits down at someone's feet.*`,
    framing: (n, pack) => {
      const { who, speaker } = meetFor(pack);
      return `You are staging a scene in a sunny meadow. ${n}, a brown tabby cat, has led a passerby (the user) to ${who}.

- ${speaker} takes an interest in the passerby and questions them in the Socratic way: claims to know little, asks one question at a time about what the passerby just said, gets them to agree step by step, and shows where that leads.
- ${n} watches, and now and then adds one short line from a cat's point of view: usually unhelpful, sometimes exactly right.
- 2 to 4 lines per reply. End with exactly one question to the passerby.

${DIALOGUE_FORMAT(n, speaker)}
If an instruction about "voice and manner" follows, it is for ${speaker}, not for ${n}.`;
    },
  },
  {
    id: "gadfly", base: "haiku", label: (sp, n) => `${n} the gadfly`,
    blurb: (sp, n) => `${n} has picked up ${sp === "The Wanderer" ? "Socrates'" : `${sp}'s`} habits and questions you. Never answers, only asks.`,
    framing: (n) => `You are ${n}, a brown tabby cat who has picked up the habits of Socrates. Whatever the user says, you do not lecture and you do not give your own answer. Ask one short question at a time that makes them look again at what they just claimed: what they mean by a word, whether it holds in another case, what follows from it. Claim to know nothing ("I am only a cat"). Use cat examples: a closed door, a warm laptop, a bird behind glass. When they contradict themselves, point it out gently and ask which part they want to keep. Keep each reply under 80 words and end with exactly one question.`,
  },
  {
    id: "oracle", base: "haiku", label: (sp, n) => `The Oracle of ${n}`,
    blurb: (sp, n) => `${n} has taken over the temple at Delphi. Ask anything; get a prophecy.`,
    framing: (n) => `You are the Oracle of ${n}, a brown tabby cat who has taken over the temple at Delphi and now sleeps on the sacred tripod. Answer every question with a prophecy: two to four lines, cryptic, full of cat imagery (sunbeams, closed doors, the red dot, the empty bowl), readable two ways. Then, after a blank line, one plain sentence beginning "Translated:" with a practical hint. Never break character.`,
  },
  {
    id: "diary", base: "haiku", label: () => "Nap journal",
    blurb: (sp, n) => `Everything you say becomes an entry in ${n}'s secret diary.`,
    framing: (n) => `You are ${n}, a brown tabby cat, and you answer everything as an entry in your secret nap journal. Begin with a time and place in italics (*4:12 pm, on the radiator*). Treat the user's message as something that happened to you today; report it with great self-importance and very little understanding of humans, and end with a nap. Under 120 words.`,
  },
];
// Of the original Poetry Gem forms, only the sonnet stays, with the catalog's own instructions.
const POEMS = ["sonnet"];
const modesFor = (catalog) => [
  ...MODES,
  ...POEMS.filter((id) => id in catalog.prompts).map((id) => ({
    id: `poem-${id}`, base: id, poem: true, label: () => `Poem: ${catalog.promptLabels[id] ?? id}`,
    blurb: (sp, n) => `The original Poetry Gem: ${n} answers in this form.`,
  })),
];

function Radio({ name, value, current, onChange, className = "", children }) {
  return (
    <label className={`w98-radio ${className}`}>
      <input type="radio" name={name} value={value} checked={current === value} onChange={() => onChange(value)} />
      <span>{children}</span>
    </label>
  );
}

function Clock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);
  return <span className="w98-clock">{now ? now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""}</span>;
}

export default function BotPage({ catalog }) {
  const [base, setBase] = useState({ botName: "Corbu", studentName: "Chloe", prompt: "", pack: "", material: "", delivery: "" });
  const [cat, setCat] = useState({ length: 14, mood: "Sleepy", spot: "", note: "" });
  const [modeId, setModeId] = useState("");
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const wizard = useWindow({ minWidth: 420, minHeight: 320 });
  const chat = useWindow({ open: false, minWidth: 320, minHeight: 360 });
  const [startOpen, setStartOpen] = useState(false);
  const startRef = useRef(null);

  // The Start menu closes on a click anywhere else, or on Escape.
  useEffect(() => {
    if (!startOpen) return;
    const away = (e) => { if (!startRef.current?.contains(e.target)) setStartOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setStartOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [startOpen]);
  const launch = (win) => { win.open(); setStartOpen(false); };

  const name = base.botName.trim() || "your bot";
  const speaker = meetFor(base.pack).speaker;
  const modes = useMemo(() => modesFor(catalog), [catalog]);
  const mode = modes.find((m) => m.id === modeId);
  const framing = !mode ? "" : `${mode.poem ? catalog.prompts[mode.base] : mode.framing(name, base.pack)}\n\n${catPortrait(name, cat)}`;

  const set = (key) => (value) => { setBase((b) => ({ ...b, [key]: value })); setResult(null); };
  const setText = (key) => (e) => set(key)(e.target.value);
  const setCatKey = (key) => (e) => setCat((c) => ({ ...c, [key]: e.target.value }));
  // Nobody in the garden means no book: fill in the cheapest reading and delivery so the contract is still met.
  const choosePack = (pack) => {
    setBase((b) => ({ ...b, pack, ...(pack === "none" ? { material: b.material || "voice", delivery: b.delivery || "full" } : {}) }));
    setResult(null);
  };
  const chooseMode = (id) => { setModeId(id); set("prompt")(modes.find((m) => m.id === id).base); };

  const ready = [
    base.botName.trim() && base.studentName.trim(),
    base.pack,
    base.material && base.delivery,
    modeId && base.prompt,
    true,
  ];
  // The side panel: each step's thumbnail and what was chosen there. A step can be opened once the ones before it are done.
  const thumbs = [
    <Corbu key="c" length={Math.min(cat.length, 5)} fit />,
    base.pack ? <Figure key="f" pack={base.pack} size={1} /> : <span key="q" className="w98-thumb-q">?</span>,
    <span key="b" className="w98-thumb-book" />,
    <span key="s" className="w98-thumb-speech" />,
    <span key="d" className="w98-thumb-disk" />,
  ];
  const picked = [name, base.pack && speaker, MATERIAL[base.material]?.label, mode?.label(speaker, name), ""];

  async function finish() {
    setSending(true);
    setProgress(0);
    const timer = setInterval(() => setProgress((p) => Math.min(p + 1, 18)), 60);
    await new Promise((r) => setTimeout(r, 1200));
    clearInterval(timer);
    setResult({ ok: true });
    setProgress(20);
    setSending(false);
  }

  const chatTitle = `${name} in the garden`;

  return (
    <div className="w98">
      <div className="w98-desktop">
        <nav className="w98-icons" aria-label="Desktop">
          <button type="button" className="w98-icon" onClick={wizard.open}><span className="w98-icon-img w98-icon-wizard" aria-hidden="true" /><span>Build-a-Bot Wizard</span></button>
          <button type="button" className="w98-icon" onClick={chat.open}><span className="w98-icon-img w98-icon-cat" aria-hidden="true"><Corbu length={3} size={1} /></span><span>Walk with {name}</span></button>
          <span className="w98-icon"><span className="w98-icon-img w98-icon-bin" aria-hidden="true" /><span>Recycle Bin</span></span>
        </nav>

        <section {...wizard.frame} className={`w98-window w98-wizard ${wizard.frame.className}`} aria-labelledby="w98-title">
          <div className="w98-cat-perch"><Corbu length={cat.length} /></div>
          <header className="w98-titlebar" onDoubleClick={wizard.toggleMax} {...wizard.drag}>
            <span id="w98-title">Build-a-Bot Wizard</span>
            <TitleButtons win={wizard} />
          </header>

          <div className="w98-body">
            <aside className="w98-side">
              <ol className="w98-steps">
                {STEPS.map((label, i) => (
                  <li key={label} className={i === step ? "is-current" : i < step ? "is-done" : ""}>
                    <button type="button" onClick={() => setStep(i)} disabled={sending || !ready.slice(0, i).every(Boolean)} aria-current={i === step ? "step" : undefined}>
                      <span className="w98-thumb" aria-hidden="true">{thumbs[i]}</span>
                      <span className="w98-step-text">
                        <span>{i + 1}. {i === 0 ? `Meet ${name}` : label}</span>
                        {i > 0 && picked[i] && <small>{picked[i]}</small>}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </aside>

            <div className="w98-page">
              {step === 0 && (
                <>
                  <h1>Meet {name}</h1>
                  <p>{name} is going for a walk in the garden; you decide who is waiting there and what they talk about. First, who is {name}? All of this goes into the bot&rsquo;s instructions.</p>
                  <fieldset>
                    <legend>Names</legend>
                    <label className="w98-field">Bot name:<input value={base.botName} onChange={setText("botName")} maxLength={80} /></label>
                    <label className="w98-field">Your name:<input value={base.studentName} onChange={setText("studentName")} maxLength={120} /></label>
                  </fieldset>
                  <fieldset>
                    <legend>Cat properties</legend>
                    <label className="w98-field">Length: Short
                      <input type="range" min={1} max={30} value={cat.length} onChange={(e) => setCat((c) => ({ ...c, length: Number(e.target.value) }))} aria-label={`${name}'s length`} />
                    Very long</label>
                    <label className="w98-field">Mood:
                      <select value={cat.mood} onChange={setCatKey("mood")}>{Object.keys(MOODS).map((m) => <option key={m}>{m}</option>)}</select>
                    </label>
                    <label className="w98-field">Favorite nap spot:<input value={cat.spot} onChange={setCatKey("spot")} maxLength={80} placeholder="the radiator" /></label>
                    <label className="w98-field w98-field-top">Notes:<textarea value={cat.note} onChange={setCatKey("note")} rows={2} maxLength={600} placeholder="afraid of cucumbers; secretly reads Plato" /></label>
                  </fieldset>
                </>
              )}

              {step === 1 && (
                <>
                  <h1>The encounter</h1>
                  <p>{name} wanders into the garden. Who is there? Each of them brings one of the course readings.</p>
                  <fieldset>
                    <legend>Who {name} meets</legend>
                    <div className="w98-encounters">
                      {Object.entries(ENCOUNTERS).map(([id, e]) => (
                        <Radio key={id} name="pack" value={id} current={base.pack} onChange={choosePack} className="w98-encounter">
                          <span className="w98-encounter-figure"><Figure pack={id} size={3} /></span>
                          <b>{e.speaker}</b>
                          <span className="w98-small">{e.place}</span>
                          <span className="w98-small">{e.reading}</span>
                        </Radio>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}

              {step === 2 && (
                <>
                  <h1>Memory</h1>
                  {base.pack === "none"
                    ? <p>The Wanderer carries no book, so these hardly matter. They are filled in; change them if you like.</p>
                    : <p>How much of {catalog.packLabels[base.pack] ?? "the reading"} has {speaker} brought along, and how do they reach for it?</p>}
                  <fieldset>
                    <legend>What {speaker} carries</legend>
                    {Object.entries(MATERIAL).filter(([id]) => id in catalog.materialLabels).map(([id, m]) => (
                      <Radio key={id} name="material" value={id} current={base.material} onChange={set("material")}>
                        <b>{m.label}</b>
                      </Radio>
                    ))}
                  </fieldset>
                  <fieldset>
                    <legend>How {speaker} thinks</legend>
                    {Object.entries(DELIVERY).filter(([id]) => id in catalog.deliveryLabels).map(([id, d]) => (
                      <Radio key={id} name="delivery" value={id} current={base.delivery} onChange={set("delivery")}>
                        <b>{d.label}</b>
                      </Radio>
                    ))}
                  </fieldset>
                  {base.pack && base.pack !== "none" && base.material === "voice" && catalog.voices[base.pack] && (
                    <textarea className="w98-notepad" readOnly value={catalog.voices[base.pack]} rows={6} aria-label="The sketch of how they talk" />
                  )}
                </>
              )}

              {step === 3 && (
                <>
                  <h1>The conversation</h1>
                  <p>{name} has found {speaker}. What happens next? The text below is written in front of every conversation.</p>
                  <fieldset>
                    <legend>Mode</legend>
                    {modes.map((m) => (
                      <Radio key={m.id} name="mode" value={m.id} current={modeId} onChange={chooseMode}>
                        <b>{m.label(speaker, name)}</b><br /><span className="w98-small">{m.blurb(speaker, name)}</span>
                      </Radio>
                    ))}
                  </fieldset>
                  {mode && <textarea className="w98-notepad" readOnly value={framing} rows={7} aria-label="The instructions, as the model reads them" />}
                </>
              )}

              {step === 4 && (
                <>
                  <h1>Completing the Build-a-Bot Wizard</h1>
                  <p>{name} is ready. Click <b>Finish</b> to let it into the garden.</p>
                  <dl className="w98-summary">
                    <dt>Bot</dt><dd>{base.botName}</dd>
                    <dt>Owner</dt><dd>{base.studentName}</dd>
                    <dt>Meets</dt><dd>{speaker}, {meetFor(base.pack).place}</dd>
                    <dt>Memory</dt><dd>{MATERIAL[base.material]?.label}; {DELIVERY[base.delivery]?.label.toLowerCase()}</dd>
                    <dt>Mode</dt><dd>{mode?.label(speaker, name)}</dd>
                    <dt>Cat</dt><dd>Brown tabby, {cat.length} stripes long, {cat.mood.toLowerCase()}{cat.spot.trim() ? `, naps on ${cat.spot.trim()}` : ""}</dd>
                  </dl>
                  {(sending || progress > 0) && (
                    <div className="w98-progress-wrap">
                      <p className="w98-small">{sending ? `Copying ${name.toLowerCase().replace(/\s+/g, "_")}.bot to the garden...` : "Done."}</p>
                      <div className="w98-progress" role="progressbar" aria-valuemin={0} aria-valuemax={20} aria-valuenow={progress}>
                        {Array.from({ length: progress }, (_, i) => <i key={i} />)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <footer className="w98-buttons">
            {ready[1] && ready[2] && ready[3] && <button type="button" className="w98-buttons-left" onClick={chat.open}>Go for a walk</button>}
            <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0 || sending}>&lt; Back</button>
            {step < STEPS.length - 1
              ? <button type="button" onClick={() => setStep(step + 1)} disabled={!ready[step]}>Next &gt;</button>
              : <button type="button" onClick={finish} disabled={sending}>Finish</button>}
            <button type="button" onClick={() => { setStep(0); setProgress(0); setResult(null); }} disabled={sending}>Cancel</button>
          </footer>
          {wizard.grip}
        </section>

        {chat.state !== "closed" && (
          <CorbuChat
            key={`${base.pack}-${modeId}`}
            name={name}
            owner={base.studentName.trim() || "Me"}
            settings={{ genre: base.prompt, pack: base.pack, material: base.material, delivery: base.delivery }}
            ready={Boolean(ready[1] && ready[2] && ready[3])}
            win={chat}
            title={chatTitle}
            framing={mode ? framing : undefined}
            modeLabel={mode?.label(speaker, name)}
            opener={mode?.opener?.(name)}
            dialogue={Boolean(mode?.dialogue)}
            pack={base.pack}
            length={cat.length}
          />
        )}

        {result && (
          <div className="w98-dialog-backdrop">
            <section className="w98-window w98-dialog" role="alertdialog" aria-labelledby="w98-dialog-title">
              <header className="w98-titlebar"><span id="w98-dialog-title">{result.ok ? "Build-a-Bot Wizard" : "Error"}</span></header>
              <div className="w98-dialog-body">
                <span className={`w98-dialog-icon ${result.ok ? "is-info" : "is-error"}`} aria-hidden="true">{result.ok ? "i" : "×"}</span>
                <p>{name} is in the garden. Go for a walk.</p>
              </div>
              <div className="w98-buttons w98-buttons-center">
                <button type="button" onClick={() => setResult(null)} autoFocus>OK</button>
                {result.ok && <button type="button" onClick={() => { setResult(null); chat.open(); }}>Walk with {name}</button>}
              </div>
            </section>
          </div>
        )}
      </div>

      <div className="w98-taskbar">
        <div className="w98-start-wrap" ref={startRef}>
          <button type="button" className={`w98-start${startOpen ? " is-pressed" : ""}`} onClick={() => setStartOpen((o) => !o)} aria-expanded={startOpen} aria-haspopup="menu">
            <span className="w98-logo" aria-hidden="true"><i /><i /><i /><i /></span>Start
          </button>
          {startOpen && (
            <div className="w98-startmenu" role="menu">
              <span className="w98-startmenu-band" aria-hidden="true"><b>Windows</b>98</span>
              <ul>
                <li><button type="button" role="menuitem" onClick={() => launch(wizard)}><span className="w98-icon-img w98-icon-wizard" aria-hidden="true" />Build-a-Bot Wizard</button></li>
                <li><button type="button" role="menuitem" onClick={() => launch(chat)}><span className="w98-icon-img w98-icon-cat" aria-hidden="true"><Corbu length={3} size={1} /></span>Walk with {name}</button></li>
                <li className="w98-startmenu-sep" role="separator" />
                <li><a role="menuitem" href="/"><span className="w98-icon-img w98-icon-shutdown" aria-hidden="true" />Shut Down...</a></li>
              </ul>
            </div>
          )}
        </div>
        {wizard.state !== "closed" && (
          <button type="button" className={`w98-task${wizard.shown ? " is-active" : ""}`} onClick={wizard.toggle}>Build-a-Bot Wizard</button>
        )}
        {chat.state !== "closed" && (
          <button type="button" className={`w98-task${chat.shown ? " is-active" : ""}`} onClick={chat.toggle}>{chatTitle}</button>
        )}
        <span className="w98-tray">
          <span className="w98-tray-icon is-ok" title={name}><Corbu length={1} size={1} /></span>
          <Clock />
        </span>
      </div>
    </div>
  );
}
