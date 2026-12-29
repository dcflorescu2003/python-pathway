import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** Iconițele de capitol, cu numele citit de cititoarele de ecran. */
export const CHAPTER_ICONS: { icon: string; label: string }[] = [
  { icon: "📘", label: "Carte" }, { icon: "📝", label: "Notițe" }, { icon: "🧱", label: "Fundamente" }, { icon: "🔢", label: "Numere" },
  { icon: "➗", label: "Calcule" }, { icon: "🧮", label: "Abac" }, { icon: "🧩", label: "Funcții" }, { icon: "⚙️", label: "Mecanism" },
  { icon: "📋", label: "Liste" }, { icon: "📶", label: "Liste ordonate" }, { icon: "🔍", label: "Căutare" }, { icon: "🔀", label: "Interclasare" },
  { icon: "🔄", label: "Sortare" }, { icon: "🫧", label: "Mulțimi" }, { icon: "🔤", label: "Șiruri de caractere" }, { icon: "💬", label: "Text" },
  { icon: "🗝️", label: "Dicționare" }, { icon: "📖", label: "Dicționar" }, { icon: "🗂️", label: "Modele de date" }, { icon: "🔲", label: "Matrice" },
  { icon: "🪆", label: "Recursivitate" }, { icon: "♾️", label: "Infinit" }, { icon: "✂️", label: "Divide et impera" }, { icon: "🪙", label: "Greedy" },
  { icon: "🏆", label: "Optim" }, { icon: "🕸️", label: "Grafuri" }, { icon: "🌳", label: "Arbori" }, { icon: "📈", label: "Programare dinamică" },
  { icon: "🏗️", label: "Clase și obiecte" }, { icon: "📦", label: "Module" }, { icon: "📁", label: "Fișiere" }, { icon: "🖥️", label: "Interfețe" },
  { icon: "🗄️", label: "Baze de date" }, { icon: "🎲", label: "Aleator" }, { icon: "⏱️", label: "Complexitate" }, { icon: "🐛", label: "Depanare" },
  { icon: "🐍", label: "Python" }, { icon: "💡", label: "Idee" }, { icon: "🎯", label: "Exersare" }, { icon: "🎓", label: "Examen" },
];

interface Props {
  id?: string;
  value: string;
  onChange: (icon: string) => void;
}

const IconPicker = ({ id, value, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  // O iconiță aleasă înainte, care nu e în listă, rămâne disponibilă.
  const icons = !value || CHAPTER_ICONS.some((i) => i.icon === value)
    ? CHAPTER_ICONS
    : [{ icon: value, label: "Iconița actuală" }, ...CHAPTER_ICONS];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          aria-label={`Alege iconița (acum ${icons.find((i) => i.icon === value)?.label ?? "niciuna"})`}
          className="flex h-10 w-full items-center justify-center gap-1.5 rounded-md border border-input bg-background px-2 text-xl hover:border-primary/50"
        >
          <span aria-hidden="true">{value || "📘"}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={12} className="w-[min(21rem,calc(100vw-1.5rem))] p-2">
        <div role="group" aria-label="Iconițe" className="grid grid-cols-8 gap-1">
          {icons.map(({ icon, label }) => (
            <button
              key={icon}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={icon === value}
              onClick={() => { onChange(icon); setOpen(false); }}
              className={cn(
                "flex aspect-square items-center justify-center rounded-lg text-xl hover:bg-secondary",
                icon === value && "bg-primary/20 ring-2 ring-primary",
              )}
            >
              {icon}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default IconPicker;
