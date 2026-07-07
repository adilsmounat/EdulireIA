# EduLire IA

EduLire IA est un prototype web de PFE pour personnaliser les activités de compréhension écrite en sixième année primaire avec l'aide de l'IA générative et analytique.

Le prototype suit le modèle ADDIE : analyse diagnostique, conception, développement, mise en œuvre et évaluation. L'IA assiste l'enseignant, mais ne remplace jamais son jugement professionnel.

## Fonctionnalités

- Espace enseignant avec inscription et connexion Supabase Auth.
- Pages protégées : tableau de bord, diagnostic, analyse, génération IA, expérimentation, évaluation et rapport.
- Mode démonstration sans compte depuis la page d'accueil.
- Saisie ou import CSV des résultats du pré-test.
- Répartition automatique en groupes G1, G2 et G3, ajustable par l'enseignant.
- Génération d'activités avec OpenAI API ou mode fictif si la clé est absente.
- Sauvegarde Supabase quand les clés sont configurées.

## Installation locale

```bash
npm install
npm run dev
```

Ouvrir `http://localhost:3000`.

## Commandes utiles

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Créer un projet Supabase

1. Aller sur `https://supabase.com`.
2. Créer un nouveau projet.
3. Ouvrir `Project Settings > API`.
4. Copier :
   - `Project URL` vers `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` vers `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Ouvrir `SQL Editor`.
6. Copier le contenu de `supabase/schema.sql`.
7. Exécuter le script SQL pour créer les tables et les règles RLS.

## Variables d'environnement

Créer un fichier `.env.local` à partir de `.env.example`.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DEMO_MODE=true
```

Si Supabase n'est pas configuré, l'application affiche :

```text
Supabase n'est pas encore configuré. Vous pouvez utiliser le mode démonstration ou ajouter les clés dans .env.local.
```

Le mode démonstration reste disponible sans compte, mais les données ne sont pas sauvegardées dans Supabase.

## OpenAI API

Ajouter `OPENAI_API_KEY` pour activer la génération réelle d'activités. Sans clé ou sans quota, l'application renvoie une activité prédéfinie structurée sans bloquer l'enseignant.

## Utilisation

- `/register` : créer un compte enseignant.
- `/login` : se connecter à l'espace enseignant.
- `/account` : consulter le profil simple.
- `/diagnostic` : saisir ou importer les résultats du pré-test.
- `/analyse` : visualiser scores, groupes et compétences faibles.
- `/generation` : générer une activité différenciée.
- `/experimentation` : associer les activités aux séances.
- `/evaluation` : saisir le post-test et mesurer les progrès.
- `/rapport` : générer une synthèse imprimable.

## Déploiement en ligne sur Vercel

1. Créer un dépôt GitHub vide depuis `https://github.com/new`.
2. Dans le dossier du projet, initialiser Git si nécessaire :

```bash
git init
git add .
git commit -m "Initial EduLire IA prototype"
git branch -M main
git remote add origin https://github.com/VOTRE_COMPTE/edulire-ia.git
git push -u origin main
```

3. Créer un compte ou se connecter sur `https://vercel.com`.
4. Cliquer sur `Add New > Project`.
5. Importer le dépôt GitHub `edulire-ia`.
6. Garder le framework détecté `Next.js`.
7. Ajouter les variables d'environnement dans `Settings > Environment Variables`.
8. Cliquer sur `Deploy`.
9. À la fin du déploiement, Vercel fournit un lien public du type `https://edulire-ia.vercel.app`.

Commande de build attendue :

```bash
npm run build
```

## Variables d'environnement sur Vercel

Ajouter ces variables dans Vercel pour activer le mode connecté et la génération réelle :

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
OPENAI_API_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DEMO_MODE=true
```

`NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` viennent de `Supabase > Project Settings > API`. `OPENAI_API_KEY` est optionnelle et reste côté serveur. Ne créez jamais `NEXT_PUBLIC_OPENAI_API_KEY`.

## Déploiement sans Supabase

EduLire IA peut être déployé même si Supabase n'est pas encore configuré. Dans ce cas, les pages de connexion et d'inscription affichent un message clair, et l'utilisateur peut cliquer sur `Essayer en mode démonstration`.

Le mode démonstration charge automatiquement 19 élèves fictifs depuis le code, sans dépendre de Supabase ni d'une génération IA en direct. Les éventuelles modifications sont conservées dans le `localStorage` du navigateur et le bouton `Réinitialiser la démonstration` restaure le jeu de données initial.

Merci de tester après déploiement sur Vercel pour vérifier que les données apparaissent bien directement à l’ouverture de l’application.

## Base de données

Le fichier `supabase/schema.sql` contient les tables :

- `teachers`
- `classes`
- `students`
- `pretest_results`
- `posttest_results`
- `generated_activities`
- `reports`

Les règles RLS limitent l'accès aux données de l'enseignant connecté.
