"use client";

import { useEffect, useState } from "react";
import { CalendarCheck } from "lucide-react";
import { loadState, saveState } from "@/lib/storage";
import type { AppState } from "@/types";
import { Card, Page, PageHeader, inputClass } from "@/components/ui";

const sessions = [
  { id: "seance-1", title: "Séance 1", focus: "Compréhension globale et explicite" },
  { id: "seance-2", title: "Séance 2", focus: "Lexique, inférence et reformulation" },
  { id: "seance-3", title: "Séance 3", focus: "Application, synthèse et réinvestissement" }
];

export default function ExperimentationPage() {
  const [state, setState] = useState<AppState | null>(null);
  useEffect(() => setState(loadState()), []);
  if (!state) return null;
  const currentState = state;

  function assign(activityId: string, sessionId: string) {
    const next = {
      ...currentState,
      activities: currentState.activities.map((activity) => activity.id === activityId ? { ...activity, sessionId } : activity)
    };
    setState(next);
    saveState(next);
  }

  return (
    <Page>
      <PageHeader title="Mise en œuvre" subtitle="Organisez une expérimentation courte en trois séances et associez les activités générées au déroulement prévu." />
      <div className="grid gap-5 lg:grid-cols-3">
        {sessions.map((session) => (
          <Card key={session.id}>
            <CalendarCheck className="h-7 w-7 text-teal" />
            <h2 className="mt-3 text-xl font-bold">{session.title}</h2>
            <p className="mt-2 text-ink/70">{session.focus}</p>
            <div className="mt-4 grid gap-3">
              {currentState.activities.filter((activity) => activity.sessionId === session.id).map((activity) => (
                <div key={activity.id} className="rounded-lg bg-paper p-3 text-sm">
                  <strong>{activity.groupName}</strong> - {activity.theme}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
      <Card className="mt-6">
        <h2 className="text-xl font-bold">Associer une activité à une séance</h2>
        <div className="mt-4 grid gap-3">
          {currentState.activities.map((activity) => (
            <div key={activity.id} className="grid gap-3 rounded-lg border border-black/10 p-3 md:grid-cols-[1fr_220px]">
              <div>
                <p className="font-semibold">{activity.groupName} - {activity.theme}</p>
                <p className="text-sm text-ink/60">{activity.difficulty}</p>
              </div>
              <select className={inputClass} value={activity.sessionId || ""} onChange={(event) => assign(activity.id, event.target.value)}>
                <option value="">Non associée</option>
                {sessions.map((session) => <option key={session.id} value={session.id}>{session.title}</option>)}
              </select>
            </div>
          ))}
        </div>
      </Card>
    </Page>
  );
}
