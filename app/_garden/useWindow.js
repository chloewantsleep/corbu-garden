"use client";

// One Windows 98 window's state, shared by the wizard and the instant-message window: open, minimized to the taskbar,
// maximized over the desktop, or closed; a size once the corner grip has been dragged; and an offset once it has
// been dragged by its title bar. BotPage.jsx owns these so the taskbar and Start menu can restore a window; the
// window itself spreads win.frame on its <section> and win.drag on its title bar, puts <TitleButtons win={win} />
// in the title bar and {win.grip} at its end.

import { useRef, useState } from "react";

// The window clicked last is drawn on top.
let topZ = 10;

export function useWindow({ open = true, minWidth = 320, minHeight = 240 } = {}) {
  const [state, setState] = useState(open ? "normal" : "closed"); // normal | min | max | closed
  const [size, setSize] = useState(null); // { w, h } once resized
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [z, setZ] = useState(0);
  const ref = useRef(null);
  const drag = useRef(null);
  const move = useRef(null);
  const raise = () => setZ(++topZ);

  // Dragging by the title bar moves the window, but keeps its title bar on the desktop, above the taskbar.
  const endMove = () => { move.current = null; };
  const dragHandlers = {
    onPointerDown: (e) => {
      if (state !== "normal" || e.button !== 0 || e.target.closest("button")) return;
      const r = ref.current.getBoundingClientRect();
      move.current = { x: e.clientX - pos.x, y: e.clientY - pos.y, left: r.left - pos.x, top: r.top - pos.y, w: r.width };
      e.currentTarget.setPointerCapture(e.pointerId);
      e.preventDefault();
    },
    onPointerMove: (e) => {
      const m = move.current;
      if (!m) return;
      const x = Math.min(window.innerWidth - 60 - m.left, Math.max(60 - m.w - m.left, e.clientX - m.x));
      const y = Math.min(window.innerHeight - 56 - m.top, Math.max(-m.top, e.clientY - m.y));
      setPos({ x, y });
    },
    onPointerUp: endMove,
    onPointerCancel: endMove,
  };

  const stop = () => { drag.current = null; };
  const grip = state === "normal" && (
    <span
      className="w98-grip"
      aria-hidden="true"
      onPointerDown={(e) => {
        const r = ref.current.getBoundingClientRect();
        drag.current = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, maxW: window.innerWidth - r.left - 4 };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        setSize({
          w: Math.min(d.maxW, Math.max(minWidth, d.w + e.clientX - d.x)),
          h: Math.max(minHeight, d.h + e.clientY - d.y),
        });
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
    />
  );

  const shown = state === "normal" || state === "max";
  const normal = state === "normal";
  const frame = {
    ref,
    hidden: !shown,
    onPointerDownCapture: raise,
    className: [state === "max" && "is-max", normal && size && "is-sized"].filter(Boolean).join(" "),
    style: {
      ...(normal && size ? { width: size.w, height: size.h } : {}),
      ...(normal && (pos.x || pos.y) ? { transform: `translate(${pos.x}px, ${pos.y}px)` } : {}),
      ...(z ? { zIndex: z } : {}),
    },
  };

  return {
    state, shown, frame, grip, drag: dragHandlers,
    open: () => { raise(); setState((s) => (s === "max" ? s : "normal")); },
    minimize: () => setState("min"),
    toggleMax: () => setState((s) => (s === "max" ? "normal" : "max")),
    close: () => setState("closed"),
    // A taskbar button: restore a minimized window, minimize a showing one.
    toggle: () => setState((s) => (s === "min" ? "normal" : s === "closed" ? s : "min")),
  };
}

export function TitleButtons({ win, onClose }) {
  return (
    <span className="w98-titlebuttons" onDoubleClick={(e) => e.stopPropagation()}>
      <button type="button" className="w98-tb" onClick={win.minimize} aria-label="Minimize">_</button>
      <button type="button" className="w98-tb" onClick={win.toggleMax} aria-label={win.state === "max" ? "Restore" : "Maximize"}>{win.state === "max" ? "❐" : "□"}</button>
      <button type="button" className="w98-tb w98-tb-close" onClick={onClose ?? win.close} aria-label="Close">×</button>
    </span>
  );
}
