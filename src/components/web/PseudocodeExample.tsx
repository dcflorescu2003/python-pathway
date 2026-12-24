import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import PseudocodeRunner from "@/components/web/PseudocodeRunner";

interface Props {
  code: string;
  input?: string;
  output?: string;
  /** Exemplu intenționat greșit. */
  wrong?: boolean;
}

/** Codul și rezultatul sunt text obișnuit în pagină; editorul se deschide la cerere. */
const PseudocodeExample = ({ code, input, output, wrong }: Props) => {
  const [open, setOpen] = useState(false);
  if (open) {
    return (
      <div className="mt-4">
        <PseudocodeRunner initialCode={code} initialInput={input} rows={Math.min(16, code.split("\n").length + 1)} />
      </div>
    );
  }
  const label = `text-xs font-mono uppercase ${wrong ? "font-bold text-red-300" : "text-primary"}`;
  return (
    <div className="mt-4">
      <pre className={`overflow-x-auto rounded-xl bg-muted/40 p-4 font-mono text-sm leading-relaxed ${wrong ? "border-2 border-destructive" : "border border-border/60"}`}><code>{code}</code></pre>
      <div className={`mt-2 grid gap-3 rounded-xl bg-muted/20 p-3 ${wrong ? "border-2 border-destructive" : "border border-primary/30"} ${input ? "sm:grid-cols-2" : ""}`}>
        {input && (
          <div>
            <p className="text-xs font-mono uppercase text-muted-foreground">Date de intrare</p>
            <pre className="mt-1 overflow-x-auto font-mono text-sm"><code>{input}</code></pre>
          </div>
        )}
        <div>
          <p className={label}>{wrong ? "Se afișează (rezultat greșit)" : "Se afișează"}</p>
          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap font-mono text-sm"><code>{output}</code></pre>
        </div>
      </div>
      <Button onClick={() => setOpen(true)} variant="outline" className="mt-3 min-h-[48px] gap-2">
        <Play className="h-4 w-4" /> Rulează și modifică
      </Button>
    </div>
  );
};

export default PseudocodeExample;
