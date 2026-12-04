"use client";

// An instant-message window for talking to the bot the wizard describes, before or after Finish, with the
// garden (Garden.jsx) on top: Corbu walks in, and each reply plays out there as speech bubbles. It sends the
// wizard's current settings to the Poetry Gem's own chat route (/api/poetry-gem/chat), so retrieval works as in
// the original Poetry Gem. That route streams newline-delimited JSON events: text, context (what retrieval added), tool_call, error.

import { useEffect, useMemo, useRef, useState } from "react";
import GardenScene, { markup, meetFor, parseBeats, parseChoices, withoutChoices } from "./Garden.jsx";
import { TitleButtons } from "./useWindow.js";

// framing: the wizard mode's own instructions, sent in place of the poem prompt. opener: a first line that starts
// the scene. dialogue: replies are speaker lines, so the transcript shows them without a "Corbu:" prefix.
export default function CorbuChat({ name, owner, settings, ready, win, title, framing, modeLabel, opener, dialogue, pack, length }) {
  const [log, setLog] = useState([]); // { who: "me" | "bot" | "sys", text }
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [arrived, setArrived] = useState(false);
  const end = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [log]);

  const speaker = meetFor(pack).speaker;
  const lastReply = log.findLast((m) => m.who === "bot")?.text ?? "";
  const lastSaid = log.findLast((m) => m.who === "me")?.text ?? "";
  // The scene replays what you said, then the reply; the reply's "> " lines become buttons once it has finished.
  const beats = useMemo(() => [...parseBeats(lastSaid, name, speaker, true), ...parseBeats(lastReply, name, speaker)], [lastSaid, lastReply, name, speaker]);
  const choices = busy || log.at(-1)?.who !== "bot" ? [] : parseChoices(lastReply).slice(0, 3);

  // Add to the bot's reply in progress (the last bot line), or put a system line just before it.
  const appendReply = (delta) => setLog((l) => {
    const i = l.findLastIndex((m) => m.who === "bot");
    return i < 0 ? l : l.map((m, j) => (j === i ? { ...m, text: m.text + delta } : m));
  });
  const addNote = (text) => setLog((l) => {
    const i = l.findLastIndex((m) => m.who === "bot");
    return i < 0 ? [...l, { who: "sys", text }] : [...l.slice(0, i), { who: "sys", text }, ...l.slice(i)];
  });

  function handle(event) {
    if (event.type === "text") appendReply(event.delta);
    else if (event.type === "context" && event.note) addNote(event.note);
    else if (event.type === "tool_call") addNote(`${speaker} looked in the book for “${event.query}” (${event.results.length} passage${event.results.length === 1 ? "" : "s"}).`);
    else if (event.type === "error") addNote(`Error: ${event.message}`);
  }

  async function send(e, said) {
    e?.preventDefault();
    const text = (said ?? draft).trim();
    if (!text || busy || !ready) return;
    setArrived(true);
    const history = log.filter((m) => m.who !== "sys" && m.text).map((m) => ({ role: m.who === "me" ? "user" : "assistant", content: m.text }));
    const messages = [...history, { role: "user", content: text }].slice(-39);
    if (messages[0].role !== "user") messages.shift();
    setLog((l) => [...l, { who: "me", text }, { who: "bot", text: "" }]);
    if (said === undefined) setDraft("");
    setBusy(true);
    try {
      const response = await fetch("/api/poetry-gem/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, messages, ...(framing ? { framingPrompt: framing } : {}) }),
      });
      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `The server answered ${response.status}.`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let n;
        while ((n = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, n).trim();
          buffer = buffer.slice(n + 1);
          if (line) handle(JSON.parse(line));
        }
      }
    } catch (error) {
      addNote(`Error: ${error.message}`);
    }
    setLog((l) => l.filter((m) => m.who !== "bot" || m.text));
    setBusy(false);
  }

  // Start the walk: Corbu walks in, and a scene mode's opener sets the conversation going.
  function start() {
    setArrived(true);
    if (opener) send(null, opener);
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) send(e);
  }

  return (
    <section {...win.frame} className={`w98-window w98-chat ${win.frame.className}`} aria-labelledby="w98-chat-title">
      <header className="w98-titlebar" onDoubleClick={win.toggleMax} {...win.drag}>
        <span id="w98-chat-title">{title}</span>
        <TitleButtons win={win} />
      </header>
      <div className="w98-menubar" aria-hidden="true"><span><u>F</u>ile</span><span><u>E</u>dit</span><span><u>V</u>iew</span><span><u>P</u>eople</span></div>

      {pack && (
        <div className="w98-chat-garden">
          <GardenScene pack={pack} name={name} you={owner} length={length} beats={beats} busy={busy} started={arrived} onStart={ready ? start : undefined} />
          {choices.length > 0 && (
            <div className="garden-choices" role="group" aria-label="What do you do?">
              {choices.map((c) => <button key={c} type="button" onClick={() => send(null, c)}>{c}</button>)}
            </div>
          )}
        </div>
      )}

      <div className="w98-chat-log" role="log" aria-live="polite">
        {!ready && <p className="w98-chat-sys">{name} doesn&rsquo;t know where to go yet. Choose who&rsquo;s in the garden, what they carry, and a mode in the wizard first.</p>}
        {ready && !log.length && <p className="w98-chat-sys">{name} is at the garden gate ({modeLabel}). {opener ? "Start the walk, or say something." : "Say something."}</p>}
        {log.map((m, i) => m.who === "sys"
          ? <p key={i} className="w98-chat-sys">*** {m.text}</p>
          : m.who === "bot" && dialogue
            ? <p key={i} className="w98-chat-line is-bot is-scene">{markup(withoutChoices(m.text))}</p>
            : <p key={i} className={`w98-chat-line is-${m.who}`}><b className="w98-chat-who">{m.who === "me" ? owner : name}:</b> {markup(m.text)}</p>)}
        {busy && <p className="w98-chat-sys">{dialogue ? `${name} and ${speaker} are talking...` : `${name} is typing...`}</p>}
        <div ref={end} />
      </div>

      <form className="w98-chat-compose" onSubmit={send}>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKeyDown} rows={2} disabled={!ready}
          placeholder={ready && dialogue ? "Pick a choice above, or say or do something yourself" : ""} aria-label={`Message to ${name}`} />
        <button type="submit" disabled={!ready || busy || !draft.trim()}>Send</button>
      </form>
      <div className="w98-statusbar">{ready ? `${modeLabel ?? settings.genre} · ${settings.pack} · ${settings.material} · ${settings.delivery}` : "Not connected"}</div>
      {win.grip}
    </section>
  );
}
