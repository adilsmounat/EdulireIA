import type { GenerationQuestion, GenerationResult, GroupName } from "@/types";

export type GroupActivityTemplate = {
  group: GroupName;
  title: string;
  groupTitle: string;
  groupProfile: string;
  difficulties: string;
  objective: string;
  readingText: string;
  instructions: string;
  questions: GenerationQuestion[];
  pedagogicalHelp: string;
  remediationOrExtension: string;
  teacherRole: string;
};

export const predefinedActivities: Record<GroupName, GroupActivityTemplate> = {
  G1: {
    group: "G1",
    title: "Le jardin de l'école",
    groupTitle: "G1 - Élèves en grande difficulté",
    groupProfile: "Élèves qui ont besoin d'un texte court, d'un vocabulaire simple et d'un guidage étape par étape.",
    difficulties: "Repérage d'informations explicites, compréhension du vocabulaire courant, reformulation d'une idée simple.",
    objective: "Identifier les informations écrites directement dans un texte court.",
    readingText:
      "Le matin, les élèves de la classe arrosent le petit jardin de l'école. Lina ferme le robinet après avoir rempli l'arrosoir. Sami enlève les papiers près des fleurs. La maîtresse remercie les élèves car le jardin devient propre et agréable.",
    instructions:
      "Lis le texte deux fois. Souligne les personnages, puis entoure les actions réalisées par les élèves.",
    questions: [
      { question: "Où se passe la scène ?", expectedAnswer: "Dans le jardin de l'école." },
      { question: "Que fait Lina après avoir rempli l'arrosoir ?", expectedAnswer: "Elle ferme le robinet." },
      { question: "Que fait Sami près des fleurs ?", expectedAnswer: "Il enlève les papiers." },
      { question: "Pourquoi la maîtresse remercie-t-elle les élèves ?", expectedAnswer: "Parce que le jardin devient propre et agréable." }
    ],
    pedagogicalHelp:
      "Faire relire phrase par phrase, montrer les mots clés et accepter une réponse orale avant le passage à l'écrit.",
    remediationOrExtension:
      "Remédiation : associer chaque personnage à son action avec des étiquettes, puis recopier une phrase correcte.",
    teacherRole:
      "Guider la lecture, reformuler les consignes, vérifier la compréhension immédiate et valoriser les réponses appuyées sur le texte."
  },
  G2: {
    group: "G2",
    title: "La bibliothèque de quartier",
    groupTitle: "G2 - Élèves avec acquis partiels",
    groupProfile: "Élèves capables de retrouver l'information principale, mais qui doivent consolider la justification et l'inférence simple.",
    difficulties: "Justification des réponses, liens entre deux informations, vocabulaire en contexte.",
    objective: "Comprendre un texte de difficulté moyenne et justifier une réponse par un indice du texte.",
    readingText:
      "Chaque mercredi, Amine se rend à la bibliothèque de quartier. Il choisit souvent des histoires d'aventure, mais cette semaine il prend un documentaire sur les abeilles. La bibliothécaire lui explique que ces insectes aident les plantes à produire des fruits. Amine décide de présenter ce qu'il a appris à ses camarades.",
    instructions:
      "Lis le texte, relève les informations importantes, puis réponds en citant un indice du texte quand c'est possible.",
    questions: [
      { question: "Quel type de livre Amine choisit-il cette semaine ?", expectedAnswer: "Il choisit un documentaire sur les abeilles." },
      { question: "Que lui explique la bibliothécaire ?", expectedAnswer: "Elle explique que les abeilles aident les plantes à produire des fruits." },
      { question: "Pourquoi Amine veut-il parler à ses camarades ?", expectedAnswer: "Il veut partager ce qu'il a appris." },
      { question: "Quel indice montre qu'Amine aime lire ?", expectedAnswer: "Il va à la bibliothèque chaque mercredi." }
    ],
    pedagogicalHelp:
      "Demander aux élèves de souligner l'indice qui soutient chaque réponse, puis de formuler une phrase complète.",
    remediationOrExtension:
      "Consolidation : transformer deux réponses courtes en réponses justifiées avec 'car' ou 'parce que'.",
    teacherRole:
      "Aider à distinguer réponse explicite et inférence simple, puis faire verbaliser la stratégie utilisée."
  },
  G3: {
    group: "G3",
    title: "Une décision pour la cour",
    groupTitle: "G3 - Élèves autonomes ou avancés",
    groupProfile: "Élèves autonomes pouvant analyser les intentions, justifier par plusieurs indices et produire une réponse personnelle structurée.",
    difficulties: "Inférences fines, interprétation des intentions, justification par plusieurs indices.",
    objective: "Interpréter une situation, justifier une réponse et proposer un prolongement écrit.",
    readingText:
      "Depuis plusieurs jours, la cour de l'école semble moins accueillante. Les élèves passent près des papiers sans les ramasser et les plus jeunes n'osent plus jouer près du vieux banc. Lors du conseil de classe, Salma propose d'organiser des équipes responsables de la propreté et de créer un coin lecture à l'ombre. Son idée surprend d'abord ses camarades, puis chacun ajoute une proposition.",
    instructions:
      "Lis attentivement le texte. Réponds aux questions en t'appuyant sur des indices précis, puis rédige une courte proposition pour améliorer la cour.",
    questions: [
      { question: "Pourquoi la cour semble-t-elle moins accueillante ?", expectedAnswer: "Il y a des papiers et les plus jeunes évitent une partie de la cour." },
      { question: "Que révèle la proposition de Salma sur son attitude ?", expectedAnswer: "Elle est responsable et cherche une solution collective." },
      { question: "Pourquoi les camarades ajoutent-ils ensuite des propositions ?", expectedAnswer: "L'idée de Salma les encourage à participer." },
      { question: "Quels deux indices justifient ton interprétation ?", expectedAnswer: "Les papiers non ramassés, les jeunes qui n'osent plus jouer, puis les propositions du conseil." }
    ],
    pedagogicalHelp:
      "Inviter les élèves à citer deux indices et à distinguer ce qui est écrit de ce qu'ils déduisent.",
    remediationOrExtension:
      "Approfondissement : rédiger un paragraphe de six lignes présentant une solution argumentée pour la cour.",
    teacherRole:
      "Relancer par des questions de justification, encourager la précision des indices et organiser une mise en commun critique."
  }
};

export function fallbackGenerationResult(group: GroupName, theme?: string, questionCount = 5): GenerationResult {
  const activity = predefinedActivities[group];
  const questions = activity.questions.slice(0, Math.max(3, Math.min(questionCount, activity.questions.length)));

  return {
    niveau: "6e année primaire",
    theme: theme?.trim() || activity.title,
    groupe: group,
    difficulte: group === "G1" ? "Guidée" : group === "G2" ? "Intermédiaire" : "Avancée",
    texte: activity.readingText,
    questions,
    feedbackPedagogique: `${activity.pedagogicalHelp}\n\n${activity.teacherRole}`,
    activitesDifferenciees: (["G1", "G2", "G3"] as const).map((item) => ({
      group: item,
      objective: predefinedActivities[item].objective,
      instructions: [predefinedActivities[item].instructions, predefinedActivities[item].remediationOrExtension]
    }))
  };
}

export function fallbackGroupGenerationResult(theme?: string): GenerationResult {
  const groupVersions = (["G1", "G2", "G3"] as const).reduce((accumulator, group) => {
    const activity = predefinedActivities[group];
    accumulator[group] = {
      text: activity.readingText,
      questions: activity.questions,
      feedbackPedagogique: `${activity.pedagogicalHelp}\n${activity.remediationOrExtension}`
    };
    return accumulator;
  }, {} as NonNullable<GenerationResult["groupVersions"]>);

  return {
    niveau: "6e année primaire",
    theme: theme?.trim() || "Activités différenciées prédéfinies",
    groupe: "G1",
    difficulte: "Différenciée",
    texte: Object.entries(groupVersions).map(([group, version]) => `${group}\n${version.text}`).join("\n\n"),
    questions: Object.values(groupVersions).flatMap((version) => version.questions),
    feedbackPedagogique: "Activités prédéfinies proposées pour poursuivre le travail sans dépendre de l'API OpenAI.",
    activitesDifferenciees: (["G1", "G2", "G3"] as const).map((group) => ({
      group,
      objective: predefinedActivities[group].objective,
      instructions: [predefinedActivities[group].instructions, predefinedActivities[group].remediationOrExtension]
    })),
    groupVersions
  };
}
