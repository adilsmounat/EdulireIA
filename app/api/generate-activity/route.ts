import { NextResponse } from "next/server";
import OpenAI from "openai";

function demoContent(groupName: string, theme: string, questionCount: number) {
  return `Mode démonstration - activité pour ${groupName}

Texte court :
Dans une classe de sixième année, les élèves découvrent un texte sur ${theme}. Le texte présente une situation proche de leur quotidien et invite à observer, comprendre puis expliquer les idées importantes.

Questions de compréhension :
${Array.from({ length: questionCount }, (_, index) => `${index + 1}. Quelle information importante peux-tu relever dans le texte ?`).join("\n")}

Activité de lexique :
Trouve deux mots liés au thème, explique leur sens avec tes propres mots, puis utilise-les dans une phrase.

Question d'inférence :
Que peut-on comprendre sans que cela soit écrit directement ? Justifie ta réponse.

Activité de reformulation :
Reformule l'idée principale du texte en deux phrases simples.

Activité d'application :
Propose une action concrète inspirée du texte et explique pourquoi elle est utile.

Correction proposée :
Accepter les réponses cohérentes, justifiées par le texte et formulées clairement.`;
}

export async function POST(request: Request) {
  const body = await request.json();
  const { groupName, theme, skill, difficulty, questionCount } = body;

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ content: demoContent(groupName, theme, questionCount) });
  }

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
        content: `Génère une activité pour ${groupName}, thème "${theme}", compétence ciblée "${skill}", difficulté "${difficulty}", ${questionCount} questions. Inclure un texte court, des questions de compréhension, une activité de lexique, une question d'inférence, une reformulation, une application et une correction proposée.`
      }
    ],
    temperature: 0.7
  });

  return NextResponse.json({ content: completion.choices[0]?.message.content || demoContent(groupName, theme, questionCount) });
}
