import Link from "next/link";
import { AccountMenu } from "@/features/auth/components/AccountMenu";
import { GitHubIcon, LogoIcon } from "./icons";
import { ThemeToggle } from "./ThemeToggle";

const REPO_URL = "https://github.com/Marcusdeks/Aedos";
const PILL_CLASS =
  "flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-stone-300 backdrop-blur transition hover:border-white/20 hover:bg-white/10 hover:text-white";

/** Cabecera común a todas las páginas: logo (enlace a la biblioteca), "Mis voces", enlace al código y la cuenta. */
export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5">
      <Link href="/" className="group flex items-center gap-3" aria-label="Aedos, ir a la biblioteca">
        <span className="from-brand-1 via-brand-2 to-brand-3 shadow-brand-2/30 grid size-10 place-items-center rounded-xl bg-linear-to-br shadow-lg transition group-hover:scale-105 group-hover:rotate-3">
          <LogoIcon className="size-5 text-white" />
        </span>
        <span className="text-xl font-semibold tracking-tight">Aedos</span>
      </Link>

      <nav className="flex items-center gap-2">
        <Link href="/voces" className={PILL_CLASS}>
          Mis voces
        </Link>
        <a href={REPO_URL} target="_blank" rel="noreferrer" className={PILL_CLASS}>
          <GitHubIcon />
          <span className="hidden sm:inline">Código</span>
        </a>
        <ThemeToggle className={PILL_CLASS} />
        <AccountMenu className={PILL_CLASS} />
      </nav>
    </header>
  );
}
