import { NextResponse } from "next/server";
import OpenAI from "openai";
import { fallbackGenerationResult } from "@/lib/fallback-activities";
import type { GroupName } from "@/types";

function isGroup(value: unknown): value is GroupName {
  return value === "G1" || value === "G2" || value === "G3";
}

function demoContent(groupName: GroupName, theme: string, questionCount: number) {
  const result = fallbackGenerationResult(groupName, theme, questionCount);
  return `La génération IA est momentanément indisponible. Une activité prédéfinie vous est proposée afin de poursuivre le travail.

Texte :
${result.texte}

Questions de compréhension :
${result.questions.map((item, index) => `${index + 1}. ${item.question}`).join("\n")}

Réponses attendues :
${result.questions.map((item, index) => `${index + 1}. ${item.expectedAnswer}`).join("\n")}

Feedback pédagogique :
${result.feedbackPedagogique}`;
}

export async function POST(request: Request) {
  const body = await request.json();
  const { groupName, theme, skill, difficulty, questionCount } = body;
  const safeGroup = isGroup(groupName) ? groupName : "G1";
  const safeTheme = typeof theme === "string" ? theme : "";
  const safeQuestionCount = Number(questionCount || 5);

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ content: demoContent(safeGroup, safeTheme, safeQuestionCount), fallback: true });
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Tu es un assistant pédagogique francophone. Tu proposes des activités de compréhension écrite pour le primaire. Tu rappelles implicitement que l'enseignant valide le contenu."
        },
        {
          role: "user",
          content: `Génère une activité pour ${safeGroup}, thème "${safeTheme}", compétence ciblée "${skill}", difficulté "${difficulty}", ${safeQuestionCount} questions. Inclure un texte court, des questions de compréhension, une activité de lexique, une question d'inférence, une reformulation, une application et une correction proposée.`
        }
      ],
      temperature: 0.7
    });

    return NextResponse.json({ content: completion.choices[0]?.message.content || demoContent(safeGroup, safeTheme, safeQuestionCount) });
  } catch {
    return NextResponse.json({ content: demoContent(safeGroup, safeTheme, safeQuestionCount), fallback: true });
  }
}
