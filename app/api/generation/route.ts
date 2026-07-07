import { NextResponse } from "next/server";
import OpenAI from "openai";
import { fallbackGenerationResult, fallbackGroupGenerationResult } from "@/lib/fallback-activities";
import type { DifferentiatedActivity, GenerationQuestion, GenerationResult, GroupName, GroupPromptPayload } from "@/types";

const groups = ["G1", "G2", "G3"] as const;

type GenerationRequest = {
  niveau?: string;
  theme?: string;
  groupe?: GroupName;
  difficulte?: string;
  competence?: string;
  nombreQuestions?: number;
  consignePedagogique?: string;
  objectifCommun?: string;
  contexte?: string;
  groupes?: GroupPromptPayload[];
};

function isGroup(value: unknown): value is GroupName {
  return typeof value === "string" && groups.includes(value as GroupName);
}

function normalizeString(value: unknown, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json({ error: code, message }, { status });
}

function fallbackResponse(result: GenerationResult) {
  return NextResponse.json({
    result,
    fallback: true,
    message: "La génération IA est momentanément indisponible. Une activité prédéfinie vous est proposée afin de poursuivre le travail."
  });
}

function parseGeneration(content: string): GenerationResult | null {
  try {
    const parsed = JSON.parse(content) as Partial<GenerationResult>;
    if (!parsed.texte || !Array.isArray(parsed.questions) || !Array.isArray(parsed.activitesDifferenciees)) {
      return null;
    }

    return {
      niveau: normalizeString(parsed.niveau, "6e année primaire"),
      theme: normalizeString(parsed.theme),
      groupe: isGroup(parsed.groupe) ? parsed.groupe : "G1",
      difficulte: normalizeString(parsed.difficulte, "Intermédiaire"),
      texte: normalizeString(parsed.texte),
      questions: parsed.questions
        .filter((question): question is GenerationQuestion => Boolean(question?.question && question?.expectedAnswer))
        .map((question) => ({
          question: normalizeString(question.question),
          expectedAnswer: normalizeString(question.expectedAnswer)
        })),
      feedbackPedagogique: normalizeString(parsed.feedbackPedagogique),
      activitesDifferenciees: parsed.activitesDifferenciees
        .filter((activity): activity is DifferentiatedActivity => isGroup(activity?.group) && Array.isArray(activity?.instructions))
        .map((activity) => ({
          group: activity.group,
          objective: normalizeString(activity.objective),
          instructions: activity.instructions.map((instruction) => normalizeString(instruction)).filter(Boolean)
        }))
    };
  } catch {
    return null;
  }
}

function parseGroupPromptGeneration(content: string): GenerationResult | null {
  try {
    const parsed = JSON.parse(content) as Partial<GenerationResult>;
    const groupVersions = parsed.groupVersions;

    if (!groupVersions || !groups.every((group) => groupVersions[group]?.text && Array.isArray(groupVersions[group]?.questions))) {
      return null;
    }

    const normalizedGroups = groups.reduce((accumulator, group) => {
      const version = groupVersions[group];
      accumulator[group] = {
        text: normalizeString(version.text),
        questions: version.questions
          .filter((question): question is GenerationQuestion => Boolean(question?.question && question?.expectedAnswer))
          .map((question) => ({
            question: normalizeString(question.question),
            expectedAnswer: normalizeString(question.expectedAnswer)
          })),
        feedbackPedagogique: normalizeString(version.feedbackPedagogique)
      };
      return accumulator;
    }, {} as NonNullable<GenerationResult["groupVersions"]>);

    return {
      niveau: normalizeString(parsed.niveau, "6e année primaire"),
      theme: normalizeString(parsed.theme, "Consigne libre"),
      objectifCommun: normalizeString(parsed.objectifCommun, "Comprendre un texte et construire le sens à partir d’indices."),
      groupe: "G1",
      difficulte: normalizeString(parsed.difficulte, "Différenciée"),
      texte: groups.map((group) => `${group}\n${normalizedGroups[group].text}`).join("\n\n"),
      questions: groups.flatMap((group) => normalizedGroups[group].questions),
      feedbackPedagogique: groups.map((group) => `${group} : ${normalizedGroups[group].feedbackPedagogique}`).join("\n\n"),
      activitesDifferenciees: groups.map((group) => ({
        group,
        objective: `${group} - compréhension écrite adaptée`,
        instructions: normalizedGroups[group].questions.map((question) => question.question)
      })),
      groupVersions: normalizedGroups,
      reponsesAttendues: groups.reduce((accumulator, group) => {
        accumulator[group] = normalizedGroups[group].questions.map((question) => question.expectedAnswer);
        return accumulator;
      }, {} as NonNullable<GenerationResult["reponsesAttendues"]>)
    };
  } catch {
    return null;
  }
}

function formatGroupsForPrompt(groupes: GroupPromptPayload[]) {
  return groupes
    .filter((group) => isGroup(group.group))
    .map((group) => {
      const students = group.students
        .slice(0, 12)
        .map((student) => `${student.name || "Élève"} (${student.totalScore}/25)`)
        .join(", ");
      return `- ${group.group} : ${group.count} élève(s), moyenne ${group.averageScore}/25, besoins prioritaires : ${group.weakSkills}. Élèves : ${students || "non renseignés"}.`;
    })
    .join("\n");
}

async function generateFromTeacherPrompt(openai: OpenAI, body: GenerationRequest) {
  const niveau = normalizeString(body.niveau, "6e année primaire");
  const contexte = normalizeString(body.contexte, "compréhension écrite");
  const consignePedagogique = normalizeString(body.consignePedagogique);
  const theme = normalizeString(body.theme);
  const objectifCommun = normalizeString(body.objectifCommun);
  const groupes = Array.isArray(body.groupes) ? body.groupes : [];

  if (!theme || !objectifCommun) {
    return errorResponse(400, "missing_fields", "Le thème commun et l’objectif commun sont obligatoires.");
  }

  const completion = await openai.chat.completions.create({
    model: "gpt-4.1-mini",
    response_format: { type: "json_object" },
    temperature: 0.7,
    messages: [
      {
        role: "system",
        content:
          "Tu es un assistant pédagogique francophone spécialisé en compréhension écrite au primaire. Réponds uniquement en JSON valide, sans Markdown."
      },
      {
        role: "user",
        content: `Génère un texte ou une activité de compréhension écrite différenciée à partir de la consigne libre de l'enseignant.

Contexte fixe :
- Niveau scolaire : ${niveau}
- Contexte : ${contexte}
- Thème commun obligatoire aux trois groupes : ${theme}
- Objectif d'apprentissage commun obligatoire : ${objectifCommun}
- Consigne pédagogique de l'enseignant : ${consignePedagogique}

Groupes déjà calculés par le diagnostic :
${formatGroupsForPrompt(groupes) || "- Groupes G1, G2 et G3 présents, effectifs non renseignés."}

Besoins à intégrer automatiquement :
- G1 : texte court, vocabulaire simple, consigne guidée et questions explicites.
- G2 : texte de difficulté moyenne, indices progressifs et justification par le texte.
- G3 : texte plus riche, inférence, reformulation, synthèse ou proposition personnelle.

Contraintes :
- Produire une version complète pour G1, G2 et G3.
- Conserver strictement le même thème et le même objectif d'apprentissage dans les trois versions.
- Ne jamais remplacer le thème commun par trois sujets différents : seul le chemin pédagogique varie.
- Adapter la longueur, le vocabulaire, les questions, les réponses attendues et le feedback pédagogique à chaque groupe.
- Garder un contenu exploitable directement par un enseignant de 6e année primaire.

Format JSON exact :
{
  "niveau": "6e année primaire",
  "theme": "titre ou thème synthétique",
  "objectifCommun": "objectif identique pour G1, G2 et G3",
  "difficulte": "Différenciée",
  "groupVersions": {
    "G1": {
      "text": "version G1 du texte",
      "questions": [
        { "question": "question G1", "expectedAnswer": "réponse attendue G1" }
      ],
      "feedbackPedagogique": "feedback adapté à G1"
    },
    "G2": {
      "text": "version G2 du texte",
      "questions": [
        { "question": "question G2", "expectedAnswer": "réponse attendue G2" }
      ],
      "feedbackPedagogique": "feedback adapté à G2"
    },
    "G3": {
      "text": "version G3 du texte",
      "questions": [
        { "question": "question G3", "expectedAnswer": "réponse attendue G3" }
      ],
      "feedbackPedagogique": "feedback adapté à G3"
    }
  }
}`
      }
    ]
  });

  const content = completion.choices[0]?.message.content;
  if (!content) {
    return errorResponse(502, "empty_response", "OpenAI a renvoyé une réponse vide.");
  }

  const result = parseGroupPromptGeneration(content);
  if (!result || !result.groupVersions) {
    return errorResponse(502, "invalid_response", "La réponse OpenAI n'a pas le format attendu.");
  }

  // The teacher's shared frame remains authoritative even if the model tries
  // to rename it in its JSON response.
  result.theme = theme;
  result.objectifCommun = objectifCommun;

  return NextResponse.json({ result });
}

export async function POST(request: Request) {
  let body: GenerationRequest;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, "invalid_json", "La requête doit contenir un JSON valide.");
  }

  if (!process.env.OPENAI_API_KEY) {
    if (normalizeString(body.objectifCommun)) {
      return fallbackResponse(fallbackGroupGenerationResult(body.theme, body.objectifCommun));
    }
    const fallbackGroup = isGroup(body.groupe) ? body.groupe : "G1";
    return fallbackResponse(fallbackGenerationResult(fallbackGroup, body.theme, Number(body.nombreQuestions || 5)));
  }

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  if (normalizeString(body.objectifCommun)) {
    try {
      return await generateFromTeacherPrompt(openai, body);
    } catch (exception) {
      const error = exception as { status?: number; code?: string; message?: string };
      if (error.status === 402 || error.code === "insufficient_quota") {
        return fallbackResponse(fallbackGroupGenerationResult(body.theme, body.objectifCommun));
      }
      if (error.status === 401) {
        return fallbackResponse(fallbackGroupGenerationResult(body.theme, body.objectifCommun));
      }
      if (error.status === 429) {
        return fallbackResponse(fallbackGroupGenerationResult(body.theme, body.objectifCommun));
      }

      return fallbackResponse(fallbackGroupGenerationResult(body.theme, body.objectifCommun));
    }
  }

  const niveau = normalizeString(body.niveau, "6e année primaire");
  const theme = normalizeString(body.theme);
  const groupe = isGroup(body.groupe) ? body.groupe : undefined;
  const difficulte = normalizeString(body.difficulte, "Intermédiaire");
  const competence = normalizeString(body.competence, "compréhension écrite");
  const nombreQuestions = Math.min(Math.max(Number(body.nombreQuestions || 5), 3), 10);

  if (!theme || !groupe) {
    return errorResponse(400, "missing_fields", "Le thème et le groupe cible sont obligatoires.");
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      temperature: 0.7,
      messages: [
        {
          role: "system",
          content:
            "Tu es un assistant pédagogique francophone spécialisé en compréhension écrite au primaire. Réponds uniquement en JSON valide, sans Markdown."
        },
        {
          role: "user",
          content: `Génère une activité de compréhension écrite différenciée.

Contraintes :
- Niveau : ${niveau}
- Thème : ${theme}
- Groupe ciblé : ${groupe}
- Difficulté : ${difficulte}
- Compétence ciblée : ${competence}
- Nombre de questions : ${nombreQuestions}
- Texte adapté à des élèves de 6e année primaire.
- Questions claires, progressives et vérifiables dans le texte.
- Réponses attendues formulées simplement.
- Feedback pédagogique utile pour l'enseignant.
- Activités différenciées pour G1, G2 et G3, même si le groupe ciblé est ${groupe}.

Format JSON exact :
{
  "niveau": "string",
  "theme": "string",
  "groupe": "G1" | "G2" | "G3",
  "difficulte": "string",
  "texte": "string",
  "questions": [
    { "question": "string", "expectedAnswer": "string" }
  ],
  "feedbackPedagogique": "string",
  "activitesDifferenciees": [
    { "group": "G1", "objective": "string", "instructions": ["string"] },
    { "group": "G2", "objective": "string", "instructions": ["string"] },
    { "group": "G3", "objective": "string", "instructions": ["string"] }
  ]
}`
        }
      ]
    });

    const content = completion.choices[0]?.message.content;
    if (!content) {
      return errorResponse(502, "empty_response", "OpenAI a renvoyé une réponse vide.");
    }

    const result = parseGeneration(content);
    if (!result || !result.texte || !result.questions.length) {
      return errorResponse(502, "invalid_response", "La réponse OpenAI n'a pas le format attendu.");
    }

    return NextResponse.json({ result });
  } catch (exception) {
    const error = exception as { status?: number; code?: string; message?: string };
    if (error.status === 402 || error.code === "insufficient_quota") {
      return fallbackResponse(fallbackGenerationResult(groupe, theme, nombreQuestions));
    }
    if (error.status === 401) {
      return fallbackResponse(fallbackGenerationResult(groupe, theme, nombreQuestions));
    }
    if (error.status === 429) {
      return fallbackResponse(fallbackGenerationResult(groupe, theme, nombreQuestions));
    }

    return fallbackResponse(fallbackGenerationResult(groupe, theme, nombreQuestions));
  }
}
