import { Link, NavLink, useLocation } from "react-router-dom";
import { useState } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import PyroLogo from "@/components/brand/PyroLogo";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { learnGrades } from "@/data/learnGrades";

const learningLinks = [{ to: "/invata", label: "Prezentare generală" }, ...learnGrades.map((g) => ({ to: `/invata/clasa-${g.grade}`, label: g.label }))];

const navItems = [
  { to: "/about", label: "Despre" },
  { to: "/tutoriale/elevi", label: "Tutoriale Elevi" },
  { to: "/tutoriale/profesori", label: "Tutoriale Profesori" },
  { to: "/pseudocod", label: "Pseudocod" },
];

const WebHeader = () => {
  const [open, setOpen] = useState(false);
  const [learningOpen, setLearningOpen] = useState(false);
  const { pathname } = useLocation();
  const learningActive = pathname.startsWith("/invata") || pathname.startsWith("/simulatoare");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link to="/about" className="flex items-center" onClick={() => setOpen(false)}>
          <PyroLogo size="sm" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" className={`gap-1 ${learningActive ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}>Lecții gratuite<ChevronDown className="h-4 w-4" /></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-56">
              {learningLinks.map((item) => <DropdownMenuItem key={item.to} asChild className="min-h-12"><Link to={item.to} aria-current={pathname === item.to ? "page" : undefined}>{item.label}</Link></DropdownMenuItem>)}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button asChild size="sm" className="ml-2">
            <Link to="/auth">Deschide aplicația</Link>
          </Button>
        </nav>

        <Button
          variant="ghost" size="icon"
          className="h-12 w-12 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Meniu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {open && (
        <nav className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-border bg-background pb-6 md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col p-4">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3 py-3 text-base font-medium ${
                    isActive
                      ? "bg-accent text-accent-foreground"
                      : "text-muted-foreground"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Button variant="ghost" className="min-h-14 justify-between px-3 text-base" onClick={() => setLearningOpen((v) => !v)} aria-expanded={learningOpen} aria-controls="mobile-learning-menu">Lecții gratuite<ChevronDown className={`h-4 w-4 transition-transform ${learningOpen ? "rotate-180" : ""}`} /></Button>
            {learningOpen && <div id="mobile-learning-menu" className="ml-3 flex flex-col border-l border-border pl-3">
              {learningLinks.map((item) => <Button asChild key={item.to} variant="ghost" className="min-h-14 justify-start text-base"><Link to={item.to} onClick={() => { setOpen(false); setLearningOpen(false); }} aria-current={pathname === item.to ? "page" : undefined}>{item.label}</Link></Button>)}
            </div>}
            <Button asChild size="lg" className="mt-3">
              <Link to="/auth" onClick={() => setOpen(false)}>
                Deschide aplicația
              </Link>
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
};

export default WebHeader;
