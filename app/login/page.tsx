"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { LogIn } from "lucide-react";
import { enableDemoMode } from "@/lib/demo-mode";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { ensureTeacherContext } from "@/lib/teacher-data";
import { Card, Page, PageHeader, buttonClass, inputClass, secondaryButtonClass } from "@/components/ui";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(searchParams.get("message") || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.");
      setLoading(false);
      return;
    }

    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError("Connexion impossible. Vérifiez l'email et le mot de passe, puis réessayez.");
      setLoading(false);
      return;
    }

    if (!signInData.session || !signInData.user) {
      setError("Connexion incomplète. Vérifiez si votre email doit être confirmé avant de vous connecter.");
      setLoading(false);
      return;
    }

    try {
      await ensureTeacherContext();
    } catch {
      setError("Connexion réussie, mais la préparation de l'espace enseignant a échoué. Réessayez dans quelques instants.");
      setLoading(false);
      return;
    }

    setMessage("Connexion réussie. Redirection vers le tableau de bord.");
    router.replace("/dashboard");
    router.refresh();
  }

  function startDemo() {
    enableDemoMode();
    router.push("/dashboard");
  }

  return (
    <Page>
      <PageHeader title="Connexion enseignant" subtitle="Connectez-vous pour accéder à votre espace EduLire IA et retrouver vos données." />
      <div className="mx-auto max-w-xl">
        <Card>
          {!isSupabaseConfigured() && <p className="mb-4 rounded-lg bg-gold/10 p-3 text-sm text-ink">Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.</p>}
          {message && <p className="mb-4 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
          {error && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
          <form onSubmit={submit} className="grid gap-4">
            <label className="grid gap-1 text-sm font-medium">Email
              <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-sm font-medium">Mot de passe
              <input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required />
            </label>
            <button className={buttonClass} type="submit" disabled={loading}>
              <LogIn className="h-4 w-4" />
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>
          <button className={`${secondaryButtonClass} mt-3 w-full`} type="button" onClick={startDemo}>
            Essayer en mode démonstration
          </button>
          <p className="mt-4 text-sm text-ink/65">Pas encore de compte ? <Link className="font-semibold text-teal" href="/register">Créer un compte</Link></p>
        </Card>
      </div>
    </Page>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
