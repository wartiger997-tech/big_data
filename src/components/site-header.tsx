"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { allLessons } from "@/lib/content/bigdata";
import { frameworks } from "@/lib/content/frameworks";
import { subjects } from "@/lib/content/iitm";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/course", label: "Course" },
  { href: "/practice", label: "Practice" },
  { href: "/frameworks", label: "Frameworks" },
  { href: "/lab", label: "3D Lab" },
  { href: "/iitm", label: "IIT Madras" },
  { href: "/reference", label: "Reference" },
];

function Mark() {
  return (
    <span className="flex size-8 items-center justify-center rounded-lg border-[1.5px] border-ink bg-orange shadow-[var(--pop-sm)]">
      <svg viewBox="0 0 32 32" width="22" height="22" aria-hidden className="shrink-0">
        <path d="M16 10.6V15.4M8.2 19.4V15.4H23.8V18.6" fill="none" stroke="#1d1b18" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <rect x="9" y="2.4" width="14" height="8.6" rx="2.6" fill="#fcd4ad" stroke="#1d1b18" strokeWidth="2" />
        <rect x="2" y="19.4" width="12.4" height="9" rx="2.6" fill="#a9c5e8" stroke="#1d1b18" strokeWidth="2" />
        <path d="M18 20.4V27.2A5.8 2.2 0 0 0 29.6 27.2V20.4Z" fill="#cbbae6" stroke="#1d1b18" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="23.8" cy="20.4" rx="5.8" ry="2.2" fill="#ece4f6" stroke="#1d1b18" strokeWidth="2" />
      </svg>
    </span>
  );
}

function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const stored = localStorage.getItem("bd:theme");
    const next = stored === "dark" ? "dark" : "light";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync persisted theme on mount
    setTheme(next);
    document.documentElement.dataset.theme = next;
  }, []);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("bd:theme", next);
  };
  return { theme, toggle };
}

export function SiteHeader() {
  const pathname = usePathname();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const item = (group: string, title: string, sub: string, href: string) => ({
      group,
      title,
      sub,
      href,
    });
    const pool = [
      ...allLessons.map(({ module, lesson }) =>
        item("Lesson", lesson.title, `${module.title} · ${lesson.minutes} min`, `/course/${module.slug}/${lesson.slug}`)
      ),
      ...frameworks.map((f) => item("Framework", f.name, f.category, `/frameworks/${f.slug}`)),
      ...subjects.map((s) => item("IIT Madras", s.name, s.short, `/iitm/${s.slug}`)),
      item("Page", "Practice", "graded exercises & solutions", "/practice"),
      item("Page", "3D Lab", "interactive diagrams", "/lab"),
      item("Page", "Reference", "coding elements & glossary", "/reference"),
    ];
    if (!needle) return pool.slice(0, 8);
    return pool
      .filter((r) => (r.title + " " + r.sub).toLowerCase().includes(needle))
      .slice(0, 14);
  }, [q]);

  return (
    <header className="sticky top-0 z-40 border-b-[1.5px] border-ink bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:px-5">
        <Link href="/" className="flex items-center gap-2">
          <Mark />
          <span className="text-[13.5px] font-bold tracking-tight">
            big<span className="text-rust">·</span>data
            <span className="ml-1 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-muted sm:inline">
              interactive
            </span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-0.5 lg:flex">
          {NAV.map((n) => {
            const active = pathname === n.href || pathname.startsWith(n.href + "/");
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors",
                  active ? "bg-ink text-paper" : "text-muted hover:bg-card-2 hover:text-ink"
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            onClick={() => setOpen(true)}
            className="flex h-8 items-center gap-2 rounded-md border border-line bg-card px-2.5 text-[11.5px] text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <Search className="size-3.5" />
            <span className="hidden sm:inline">Search lessons…</span>
            <kbd className="hidden rounded border border-line bg-card-2 px-1 text-[9.5px] sm:inline">⌘K</kbd>
          </button>
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-card text-ink transition-colors hover:border-line-strong"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
          <button
            onClick={() => setMenu((m) => !m)}
            aria-label="Menu"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-line bg-card lg:hidden"
          >
            {menu ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {menu && (
        <nav className="border-t border-line bg-sheet px-3 py-2 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMenu(false)}
              className="block rounded-md px-2 py-2 text-[13px] text-ink-2 hover:bg-card-2"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl gap-0 p-0">
          <DialogTitle className="sr-only">Search the course</DialogTitle>
          <div className="flex items-center gap-2 border-b border-line px-4 py-3">
            <Search className="size-4 text-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search lessons, frameworks, subjects…"
              className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted-2"
            />
          </div>
          <div className="max-h-[55vh] overflow-auto p-2">
            {results.length === 0 && (
              <p className="px-3 py-6 text-center text-[12px] text-muted">No matches for “{q}”.</p>
            )}
            {results.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between gap-3 rounded-md px-3 py-2 hover:bg-card-2"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[12.5px] font-semibold">{r.title}</span>
                  <span className="block truncate text-[10.5px] text-muted">{r.sub}</span>
                </span>
                <span className="shrink-0 rounded border border-line px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-muted">
                  {r.group}
                </span>
              </Link>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}