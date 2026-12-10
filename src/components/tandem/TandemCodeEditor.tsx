import { useEffect, useRef, useState } from "react";
import * as Y from "yjs";
import { yCollab, yUndoManagerKeymap } from "y-codemirror.next";
import { Awareness, encodeAwarenessUpdate, applyAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
import { EditorState, Compartment } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, drawSelection, highlightActiveLine } from "@codemirror/view";
import { defaultKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { indentUnit, bracketMatching, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { closeBrackets } from "@codemirror/autocomplete";
import { supabase } from "@/integrations/supabase/client";
import { pythonHighlighting, editorTheme } from "@/components/CodeEditor";

const toB64 = (u: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const fromB64 = (b: string) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0));

const COLORS = ["#22d3ee", "#a3e635", "#f472b6", "#fbbf24"];
const REMOTE = "remote";

interface Props {
  teamId: string;
  initialState: string | null;
  userName: string;
  userIndex: number;
  onCodeChange: (code: string) => void;
  onPeersChange?: (names: string[]) => void;
  onSolvedBroadcast?: () => void;
  /** Called by parent to obtain a function that broadcasts "solved". */
  registerSolvedSender?: (fn: () => void) => void;
  /** În modul cu schimb de roluri, observatorul nu poate scrie. */
  readOnly?: boolean;
}

/** Editor de cod comun: Yjs peste un canal privat de broadcast al echipei, cu salvare periodică. */
const TandemCodeEditor = ({ teamId, initialState, userName, userIndex, onCodeChange, onPeersChange, onSolvedBroadcast, registerSolvedSender, readOnly = false }: Props) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const roRef = useRef(new Compartment());
  const readOnlyRef = useRef(readOnly);
  readOnlyRef.current = readOnly;
  const [status, setStatus] = useState<"connecting" | "online" | "offline">("connecting");
  const cbRef = useRef({ onCodeChange, onPeersChange, onSolvedBroadcast });
  cbRef.current = { onCodeChange, onPeersChange, onSolvedBroadcast };

  useEffect(() => {
    if (!hostRef.current) return;
    const doc = new Y.Doc();
    if (initialState) {
      try { Y.applyUpdate(doc, fromB64(initialState), REMOTE); } catch { /* stare coruptă: pornim gol */ }
    }
    const ytext = doc.getText("code");
    const awareness = new Awareness(doc);
    const color = COLORS[userIndex % COLORS.length];
    awareness.setLocalStateField("user", { name: userName, color, colorLight: color + "33" });
    const undoManager = new Y.UndoManager(ytext);

    const channel = supabase.channel(`tandem:${teamId}`, { config: { private: true, broadcast: { self: false } } });
    const send = (event: string, payload: Record<string, unknown>) =>
      channel.send({ type: "broadcast", event, payload });

    // Salvare periodică (debounce 3 s) a stării complete
    let saveTimer: ReturnType<typeof setTimeout> | null = null;
    const save = () => {
      saveTimer = null;
      void supabase.rpc("tandem_save", { _team_id: teamId, _ydoc_state: toB64(Y.encodeStateAsUpdate(doc)), _code_text: ytext.toString() });
    };
    const scheduleSave = () => { if (saveTimer) clearTimeout(saveTimer); saveTimer = setTimeout(save, 3000); };

    doc.on("update", (update: Uint8Array, origin: unknown) => {
      cbRef.current.onCodeChange(ytext.toString());
      if (origin !== REMOTE) {
        void send("update", { u: toB64(update) });
        scheduleSave();
      }
    });
    awareness.on("update", ({ added, updated, removed }: { added: number[]; updated: number[]; removed: number[] }, origin: unknown) => {
      if (origin !== REMOTE) {
        void send("aw", { u: toB64(encodeAwarenessUpdate(awareness, [...added, ...updated, ...removed])) });
      }
      const names: string[] = [];
      awareness.getStates().forEach((st, id) => { if (id !== doc.clientID && st.user?.name) names.push(st.user.name); });
      cbRef.current.onPeersChange?.(names);
    });

    channel
      .on("broadcast", { event: "update" }, ({ payload }) => { try { Y.applyUpdate(doc, fromB64(payload.u), REMOTE); } catch { /* ignore */ } })
      .on("broadcast", { event: "aw" }, ({ payload }) => { try { applyAwarenessUpdate(awareness, fromB64(payload.u), REMOTE); } catch { /* ignore */ } })
      .on("broadcast", { event: "sync-req" }, ({ payload }) => {
        const diff = Y.encodeStateAsUpdate(doc, fromB64(payload.sv));
        void send("sync-res", { u: toB64(diff) });
        void send("aw", { u: toB64(encodeAwarenessUpdate(awareness, [doc.clientID])) });
      })
      .on("broadcast", { event: "sync-res" }, ({ payload }) => { try { Y.applyUpdate(doc, fromB64(payload.u), REMOTE); } catch { /* ignore */ } })
      .on("broadcast", { event: "solved" }, () => cbRef.current.onSolvedBroadcast?.())
      .subscribe((s) => {
        if (s === "SUBSCRIBED") {
          setStatus("online");
          void send("sync-req", { sv: toB64(Y.encodeStateVector(doc)) });
          void send("aw", { u: toB64(encodeAwarenessUpdate(awareness, [doc.clientID])) });
        } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT" || s === "CLOSED") {
          setStatus("offline");
        }
      });

    registerSolvedSender?.(() => void send("solved", {}));

    const view = new EditorView({
      parent: hostRef.current,
      state: EditorState.create({
        doc: ytext.toString(),
        extensions: [
          lineNumbers(), drawSelection(), highlightActiveLine(), indentOnInput(), bracketMatching(), closeBrackets(),
          indentUnit.of("    "), EditorState.tabSize.of(4), python(), syntaxHighlighting(pythonHighlighting), editorTheme,
          keymap.of([...yUndoManagerKeymap, indentWithTab, ...defaultKeymap]),
          yCollab(ytext, awareness, { undoManager }),
          roRef.current.of([EditorState.readOnly.of(readOnlyRef.current), EditorView.editable.of(!readOnlyRef.current)]),
        ],
      }),
    });
    viewRef.current = view;
    cbRef.current.onCodeChange(ytext.toString());

    const onHide = () => { if (saveTimer) { clearTimeout(saveTimer); save(); } };
    window.addEventListener("pagehide", onHide);

    return () => {
      window.removeEventListener("pagehide", onHide);
      if (saveTimer) { clearTimeout(saveTimer); save(); }
      removeAwarenessStates(awareness, [doc.clientID], "local");
      supabase.removeChannel(channel);
      viewRef.current = null;
      view.destroy();
      awareness.destroy();
      doc.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teamId]);

  useEffect(() => {
    viewRef.current?.dispatch({ effects: roRef.current.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) });
  }, [readOnly]);

  return (
    <div className="rounded-xl border border-border overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 bg-secondary/40 border-b border-border text-xs">
        <span className="font-mono text-muted-foreground">cod comun · main.py</span>
        <span className={status === "online" ? "text-primary" : status === "offline" ? "text-destructive" : "text-muted-foreground"}>
          {status === "online" ? "● conectat" : status === "offline" ? "● deconectat – codul tău se salvează în continuare" : "● se conectează…"}
        </span>
      </div>
      <div ref={hostRef} className="min-h-[240px]" />
    </div>
  );
};

export default TandemCodeEditor;
