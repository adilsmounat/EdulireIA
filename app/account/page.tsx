"use client";

import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { ensureTeacherContext } from "@/lib/teacher-data";
import { getSupabaseClient } from "@/lib/supabase";
import { Card, Page, PageHeader, StatCard } from "@/components/ui";

type AccountInfo = {
  fullName: string;
  email: string;
  teacherId: string;
  classId: string;
};

export default function AccountPage() {
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setMessage("Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.");
        return;
      }
      const { data } = await supabase.auth.getUser();
      if (!data.user) return;
      const context = await ensureTeacherContext();
      if (!context) return;
      setAccount({
        fullName: data.user.user_metadata?.full_name || data.user.email || "Enseignant",
        email: data.user.email || "",
        teacherId: context.teacherId,
        classId: context.classId
      });
    }

    load();
  }, []);

  return (
    <Page>
      <PageHeader title="Espace enseignant" subtitle="Profil simple du compte connecté et contexte de sauvegarde Supabase." />
      <Card>
        <UserRound className="h-8 w-8 text-teal" />
        {message && <p className="mt-4 rounded-lg bg-gold/10 p-3 text-sm text-ink">{message}</p>}
        {account && (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <StatCard label="Nom complet" value={account.fullName} />
            <StatCard label="Email" value={account.email} tone="sage" />
            <StatCard label="Profil enseignant" value={account.teacherId.slice(0, 8)} tone="gold" />
            <StatCard label="Classe active" value={account.classId.slice(0, 8)} tone="coral" />
          </div>
        )}
      </Card>
    </Page>
  );
}
