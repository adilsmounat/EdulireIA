"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { UserPlus } from "lucide-react";
import { ensureTeacherContext } from "@/lib/teacher-data";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { Card, Page, PageHeader, buttonClass, inputClass } from "@/components/ui";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.");
      return;
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });

    if (signUpError) {
      setError("Inscription impossible. Vérifiez les informations saisies ou essayez avec un autre email.");
      return;
    }

    try {
      await ensureTeacherContext(fullName);
    } catch {
      setMessage("Compte créé. Le profil enseignant sera finalisé lors de la prochaine connexion.");
      return;
    }

    setMessage("Compte enseignant créé avec succès. Vous pouvez maintenant vous connecter.");
  }

  return (
    <Page>
      <PageHeader title="Inscription enseignant" subtitle="Créez un compte pour sauvegarder les classes, résultats et activités générées." />
      <div className="mx-auto max-w-xl">
        <Card>
          {!isSupabaseConfigured() && <p className="mb-4 rounded-lg bg-gold/10 p-3 text-sm text-ink">Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.</p>}
          {message && <p className="mb-4 rounded-lg bg-teal/10 p-3 text-sm text-teal">{message}</p>}
          {error && <p className="mb-4 rounded-lg bg-coral/10 p-3 text-sm text-coral">{error}</p>}
          <form onSubmit={submit} className="grid gap-4">
            <label className="grid gap-1 text-sm font-medium">Nom complet
              <input className={inputClass} value={fullName} onChange={(event) => setFullName(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-sm font-medium">Email
              <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-sm font-medium">Mot de passe
              <input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Confirmation du mot de passe
              <input className={inputClass} type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={6} />
            </label>
            <button className={buttonClass} type="submit"><UserPlus className="h-4 w-4" />Créer mon compte</button>
          </form>
          <p className="mt-4 text-sm text-ink/65">Déjà inscrit ? <Link className="font-semibold text-teal" href="/login">Se connecter</Link></p>
        </Card>
      </div>
    </Page>
  );
}
