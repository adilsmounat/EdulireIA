"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, BookOpenCheck, ClipboardCheck, FileText, FlaskConical, Home, LineChart, LogIn, LogOut, PenLine, UserPlus, Users } from "lucide-react";
import { InstallPWAButton } from "@/components/InstallPrompt";
import { disableDemoMode, isDemoMode } from "@/lib/demo-mode";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

const publicLinks = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/login", label: "Connexion", icon: LogIn },
  { href: "/register", label: "Inscription", icon: UserPlus }
];

const teacherLinks = [
  { href: "/dashboard", label: "Tableau de bord", icon: BarChart3 },
  { href: "/diagnostic", label: "Diagnostic initial", icon: PenLine },
  { href: "/groupes", label: "Groupes de besoin", icon: Users },
  { href: "/generation", label: "Conception des supports", icon: BookOpenCheck },
  { href: "/experimentation", label: "Expérimentation", icon: FlaskConical },
  { href: "/evaluation", label: "Évaluation", icon: ClipboardCheck },
  { href: "/analyse", label: "Analyse de l’évolution", icon: LineChart },
  { href: "/rapport", label: "Rapport", icon: FileText }
];

const protectedPaths = ["/dashboard", "/donnees", "/diagnostic", "/groupes", "/synthese", "/demo", "/analyse", "/generation", "/experimentation", "/evaluation", "/rapport", "/account"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [demo, setDemo] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // The app remains fully usable if registration fails.
      });
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const supabase = getSupabaseClient();
    const demoEnabled = isDemoMode();
    setDemo(demoEnabled);

    if (!supabase) {
      setIsAuthenticated(false);
      setChecking(false);
      if (protectedPaths.includes(pathname) && !demoEnabled) {
        router.replace("/login?message=Veuillez%20vous%20connecter%20pour%20acc%C3%A9der%20%C3%A0%20votre%20espace%20enseignant.");
      }
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const connected = Boolean(data.session);
      setIsAuthenticated(connected);
      setChecking(false);
      if (protectedPaths.includes(pathname) && !connected && !demoEnabled) {
        router.replace("/login?message=Veuillez%20vous%20connecter%20pour%20acc%C3%A9der%20%C3%A0%20votre%20espace%20enseignant.");
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAuthenticated(Boolean(session));
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [pathname, router]);

  const links = useMemo(() => (isAuthenticated || demo ? teacherLinks : publicLinks), [isAuthenticated, demo]);

  async function logout() {
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    disableDemoMode();
    setDemo(false);
    setIsAuthenticated(false);
    router.push("/");
  }

  const protectedBlocked = protectedPaths.includes(pathname) && !checking && !isAuthenticated && !demo;

  return (
    <div className="min-h-screen bg-paper">
      <nav className="sticky top-0 z-20 border-b border-black/10 bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold text-ink">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-teal text-white">E</span>
            EduLire IA
          </Link>
          {demo && (
            <span className="hidden rounded-lg border border-gold/30 bg-gold/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] text-ink md:inline-flex">
              Mode démonstration
            </span>
          )}
          <div className="hidden items-center gap-1 overflow-x-auto lg:flex">
            {links.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active ? "bg-ink text-white" : "text-ink/70 hover:bg-white hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
            {(isAuthenticated || demo) && (
              <>
                <InstallPWAButton />
                <button onClick={logout} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-ink/70 transition hover:bg-white hover:text-ink">
                  <LogOut className="h-4 w-4" />
                  {demo ? "Quitter la démo" : "Déconnexion"}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden">
          {links.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  active ? "bg-ink text-white" : "bg-white text-ink/75"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
          {(isAuthenticated || demo) && (
            <>
              <InstallPWAButton compact />
              <button onClick={logout} className="flex shrink-0 items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-ink/75">
                <LogOut className="h-4 w-4" />
                {demo ? "Quitter la démo" : "Déconnexion"}
              </button>
            </>
          )}
        </div>
      </nav>
      <main>
        {!isSupabaseConfigured() && !demo && (
          <div className="mx-auto mt-4 max-w-7xl px-4">
            <div className="rounded-lg border border-gold/30 bg-gold/10 p-3 text-sm text-ink">
              Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.
            </div>
          </div>
        )}
        {protectedBlocked ? null : children}
      </main>
    </div>
  );
}
