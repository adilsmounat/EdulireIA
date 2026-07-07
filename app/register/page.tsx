"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { UserPlus } from "lucide-react";
import { ensureTeacherContext } from "@/lib/teacher-data";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { Card, Page, PageHeader, buttonClass, inputClass } from "@/components/ui";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [classLevel, setClassLevel] = useState("Sixième année primaire");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      setLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setError("Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.");
      setLoading(false);
      return;
    }

    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, school_name: schoolName, class_level: classLevel } }
    });

    if (signUpError) {
      setError("Inscription impossible. Vérifiez les informations saisies ou essayez avec un autre email.");
      setLoading(false);
      return;
    }

    try {
      await ensureTeacherContext({ fullName, schoolName, classLevel });
    } catch {
      setMessage("Compte créé. Le profil enseignant sera finalisé lors de la prochaine connexion.");
      setLoading(false);
      return;
    }

    setMessage("Compte enseignant créé avec succès. Redirection vers le tableau de bord.");
    router.replace("/dashboard");
    router.refresh();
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
            <label className="grid gap-1 text-sm font-medium">Établissement
              <input className={inputClass} value={schoolName} onChange={(event) => setSchoolName(event.target.value)} placeholder="Nom de l'établissement" />
            </label>
            <label className="grid gap-1 text-sm font-medium">Niveau / classe
              <input className={inputClass} value={classLevel} onChange={(event) => setClassLevel(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-sm font-medium">Mot de passe
              <input className={inputClass} type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} />
            </label>
            <label className="grid gap-1 text-sm font-medium">Confirmation du mot de passe
              <input className={inputClass} type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required minLength={6} />
            </label>
            <button className={buttonClass} type="submit" disabled={loading}><UserPlus className="h-4 w-4" />{loading ? "Création..." : "Créer mon compte"}</button>
          </form>
          <p className="mt-4 text-sm text-ink/65">Déjà inscrit ? <Link className="font-semibold text-teal" href="/login">Se connecter</Link></p>
        </Card>
      </div>
    </Page>
  );
}
