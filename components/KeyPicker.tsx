"use client";

import { useEffect, useRef, useState } from "react";
import { notesFor, prettyNote, type MusicalKey, type Mode, type Notation } from "../lib/pitch";

type Props = {
  musicalKey: MusicalKey | null;
  notation: Notation;
  onKeyChange: (key: MusicalKey | null) => void;
  onNotationChange: (notation: Notation) => void;
};

export default function KeyPicker({ musicalKey, notation, onKeyChange, onNotationChange }: Props) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const notes = notesFor(notation);
  const keyText = musicalKey ? `${prettyNote(notes[musicalKey.root])} ${musicalKey.mode === "minor" ? "minor" : "major"}` : "キーなし";

  useEffect(() => {
    if (!open) return;
    function onPointer(e: PointerEvent) {
      if (!container.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function chooseRoot(root: number) {
    onKeyChange({ root, mode: musicalKey?.mode ?? "minor" });
  }
  function chooseMode(mode: Mode) {
    onKeyChange({ root: musicalKey?.root ?? 0, mode });
  }

  return (
    <div className="key-field" ref={container}>
      <label id="key-label" htmlFor="key-trigger">元キー</label>
      <button ref={trigger} id="key-trigger" type="button" className="key-trigger"
        aria-expanded={open} aria-controls={open ? "key-picker" : undefined}
        onClick={() => setOpen(v => !v)}>
        <span>{keyText}</span><span className={`chevron ${open ? "expanded" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div id="key-picker" className="key-picker" role="group" aria-label="キーを選択">
          <div className="picker-group">
            <span className="picker-label">表記</span>
            <div className="segmented" role="group" aria-label="キーの表記">
              <button type="button" aria-pressed={notation === "sharp"} onClick={() => onNotationChange("sharp")}>♯ Sharp</button>
              <button type="button" aria-pressed={notation === "flat"} onClick={() => onNotationChange("flat")}>♭ Flat</button>
            </div>
          </div>
          <div className="picker-group">
            <span className="picker-label">ルート音</span>
            <div className="note-grid" role="group" aria-label="ルート音">
              {notes.map((note, root) => <button key={root} type="button"
                aria-pressed={musicalKey?.root === root}
                onClick={() => chooseRoot(root)}>{prettyNote(note)}</button>)}
            </div>
          </div>
          <div className="picker-group">
            <span className="picker-label">モード</span>
            <div className="segmented" role="group" aria-label="モード">
              <button type="button" aria-pressed={musicalKey?.mode === "major"} onClick={() => chooseMode("major")}>Major</button>
              <button type="button" aria-pressed={musicalKey?.mode === "minor"} onClick={() => chooseMode("minor")}>Minor</button>
            </div>
          </div>
          <div className="picker-actions">
            <button type="button" className="clear-key" onClick={() => onKeyChange(null)}>キーなし</button>
            <button type="button" className="done" onClick={() => { setOpen(false); trigger.current?.focus(); }}>閉じる</button>
          </div>
        </div>
      )}
    </div>
  );
}
