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
    title: "Protéger l’environnement : les gestes simples",
    groupTitle: "G1 - Élèves en grande difficulté",
    groupProfile: "Élèves qui ont besoin d'un texte court, d'un vocabulaire simple et d'un guidage étape par étape.",
    difficulties: "Repérage d'informations explicites, compréhension du vocabulaire courant, reformulation d'une idée simple.",
    objective: "Comprendre comment protéger l’environnement et identifier les gestes responsables présentés dans un texte.",
    readingText:
      "Pour protéger l’environnement, les élèves agissent dans leur école. Lina ferme le robinet pour économiser l’eau. Sami ramasse les papiers et les place dans une poubelle. Grâce à ces gestes simples, leur école reste propre.",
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
    title: "Protéger l’environnement : agir ensemble",
    groupTitle: "G2 - Élèves avec acquis partiels",
    groupProfile: "Élèves capables de retrouver l'information principale, mais qui doivent consolider la justification et l'inférence simple.",
    difficulties: "Justification des réponses, liens entre deux informations, vocabulaire en contexte.",
    objective: "Comprendre comment protéger l’environnement et identifier les gestes responsables présentés dans un texte.",
    readingText:
      "Pour mieux protéger l’environnement, la classe observe la quantité de déchets jetés chaque jour. Les élèves découvrent que plusieurs objets peuvent être réutilisés ou triés. Ils installent alors des boîtes de collecte et préparent des affiches pour expliquer leurs choix. Après une semaine, la poubelle ordinaire est moins remplie.",
    instructions:
      "Lis le texte, relève les informations importantes, puis réponds en citant un indice du texte quand c'est possible.",
    questions: [
      { question: "Qu’observent les élèves au début du projet ?", expectedAnswer: "Ils observent la quantité de déchets jetés chaque jour." },
      { question: "Quelles solutions mettent-ils en place ?", expectedAnswer: "Ils installent des boîtes de collecte et préparent des affiches." },
      { question: "Pourquoi la poubelle ordinaire est-elle moins remplie ?", expectedAnswer: "Parce que les élèves réutilisent ou trient davantage d’objets." },
      { question: "Quel indice montre que leur action protège l’environnement ?", expectedAnswer: "Après une semaine, la poubelle ordinaire est moins remplie." }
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
    title: "Protéger l’environnement : imaginer des solutions durables",
    groupTitle: "G3 - Élèves autonomes ou avancés",
    groupProfile: "Élèves autonomes pouvant analyser les intentions, justifier par plusieurs indices et produire une réponse personnelle structurée.",
    difficulties: "Inférences fines, interprétation des intentions, justification par plusieurs indices.",
    objective: "Comprendre comment protéger l’environnement et identifier les gestes responsables présentés dans un texte.",
    readingText:
      "Lors du conseil de classe consacré à la protection de l’environnement, Salma remarque que les actions ponctuelles ne suffisent pas toujours. Elle propose de réduire les déchets à la source, de récupérer l’eau de pluie pour les plantes et de mesurer chaque mois les progrès accomplis. Certains camarades hésitent devant ces changements, mais le groupe comprend peu à peu qu’une solution durable exige des efforts réguliers et des décisions collectives.",
    instructions:
      "Lis attentivement le texte. Réponds aux questions en t'appuyant sur des indices précis, puis rédige une proposition personnelle pour mieux protéger l’environnement.",
    questions: [
      { question: "Pourquoi Salma pense-t-elle que les actions ponctuelles ne suffisent pas ?", expectedAnswer: "Parce qu’une protection durable demande des efforts réguliers." },
      { question: "Que révèlent ses propositions sur sa manière de protéger l’environnement ?", expectedAnswer: "Elle cherche des solutions durables, mesurables et collectives." },
      { question: "Reformule l’idée principale du texte avec tes propres mots.", expectedAnswer: "Protéger l’environnement exige des actions régulières et une participation collective." },
      { question: "Propose une autre action durable et justifie son intérêt.", expectedAnswer: "Une proposition personnelle cohérente et argumentée liée à la protection de l’environnement." }
    ],
    pedagogicalHelp:
      "Inviter les élèves à citer deux indices et à distinguer ce qui est écrit de ce qu'ils déduisent.",
    remediationOrExtension:
      "Approfondissement : rédiger un paragraphe de six lignes présentant une solution argumentée pour protéger durablement l’environnement.",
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

export function fallbackGroupGenerationResult(theme?: string, objectifCommun?: string): GenerationResult {
  const commonTheme = theme?.trim() || "La protection de l’environnement";
  const commonObjective = objectifCommun?.trim() || "Comprendre un texte et construire le sens à partir d’indices.";
  const paths: Record<GroupName, { text: string; questions: GenerationQuestion[]; feedback: string }> = {
    G1: {
      text: `${commonTheme} concerne toute la classe. Les élèves observent une situation simple liée à ce thème. Ils repèrent les personnages, le lieu et les actions importantes afin de comprendre le message principal.`,
      questions: [
        { question: `Quel est le thème du texte ?`, expectedAnswer: commonTheme },
        { question: "Quelles informations importantes sont écrites directement dans le texte ?", expectedAnswer: "Les personnages, le lieu et les actions importantes." },
        { question: "Quel est le message principal ?", expectedAnswer: "Une réponse simple cohérente avec le thème commun." }
      ],
      feedback: "Faire lire phrase par phrase, expliquer le vocabulaire et guider le repérage des informations explicites."
    },
    G2: {
      text: `Dans une situation liée au thème « ${commonTheme} », plusieurs indices permettent de comprendre les actions et leurs conséquences. Les élèves relient ces informations, puis justifient leur compréhension en citant des passages précis.`,
      questions: [
        { question: "Quelle idée principale se dégage du texte ?", expectedAnswer: `Une idée cohérente avec le thème « ${commonTheme} ».` },
        { question: "Quel indice du texte justifie cette réponse ?", expectedAnswer: "Un passage précis relevé dans le texte." },
        { question: "Quel lien peut-on établir entre les actions et leurs conséquences ?", expectedAnswer: "Une relation justifiée à partir des indices du texte." }
      ],
      feedback: "Donner des indices progressifs et demander une justification introduite par « parce que » ou appuyée sur une citation."
    },
    G3: {
      text: `Le thème « ${commonTheme} » soulève des choix, des conséquences et différents points de vue. À partir d’indices explicites et implicites, les élèves interprètent la situation, reformulent son enjeu et élaborent une proposition personnelle argumentée.`,
      questions: [
        { question: "Quelle intention implicite peut-on déduire du texte ?", expectedAnswer: "Une inférence argumentée à partir de plusieurs indices." },
        { question: "Reformule l’enjeu principal avec tes propres mots.", expectedAnswer: `Une reformulation fidèle au thème « ${commonTheme} ».` },
        { question: "Propose une solution personnelle et justifie-la.", expectedAnswer: "Une proposition cohérente, structurée et argumentée." }
      ],
      feedback: "Exiger plusieurs indices, une reformulation personnelle et une justification structurée."
    }
  };
  const groupVersions = (["G1", "G2", "G3"] as const).reduce((accumulator, group) => {
    accumulator[group] = {
      text: paths[group].text,
      questions: paths[group].questions,
      feedbackPedagogique: paths[group].feedback
    };
    return accumulator;
  }, {} as NonNullable<GenerationResult["groupVersions"]>);

  return {
    niveau: "6e année primaire",
    theme: commonTheme,
    objectifCommun: commonObjective,
    groupe: "G1",
    difficulte: "Différenciée",
    texte: Object.entries(groupVersions).map(([group, version]) => `${group}\n${version.text}`).join("\n\n"),
    questions: Object.values(groupVersions).flatMap((version) => version.questions),
    feedbackPedagogique: "Activités prédéfinies proposées pour poursuivre le travail sans dépendre de l'API OpenAI.",
    activitesDifferenciees: (["G1", "G2", "G3"] as const).map((group) => ({
      group,
      objective: commonObjective,
      instructions: [paths[group].feedback]
    })),
    groupVersions
  };
}
