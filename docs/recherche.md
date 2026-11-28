# Phase 1 — Recherche (28/11/2026)

Légende : **[F]** fait sourcé · **[I]** inférence · **[H]** hypothèse à vérifier.

## 1. Contexte moteurs de recherche
- [F] Google a lancé la November 2026 Core Update, 3e de l'année, première depuis l'arrivée d'AI Overviews / AI Mode en France (22 juillet 2026). https://www.blogdumoderateur.com/seo-google-november-2026-core-update/
- [F] Mesure Raptive (cuisine, mars 2026) : CTR 30–50 % plus bas sur les requêtes avec AI Overview ; les sites gagnants restent ceux forts en profondeur, fraîcheur, autorité, expérience. https://raptive.com/blog/googles-march-2026-core-update/
- [F] Les mises à jour 2026 ont visé les sites publiant en masse des articles similaires sans expertise. https://medium.com/@krishnaayvasudev/google-algorithm-updates-2026-the-question-nobody-is-asking-after-the-march-shake-up-87b22f86f9cf
- [F] Search Console affiche désormais les impressions dans AI Overviews / AI Mode ; « Sources préférées » étendu aux réponses IA. https://www.yellowhead.com/blog/google-search-changes-2026/
- [F] Analyse Siècle Digital (mai 2026) : Google valorise le contenu impossible à imiter par une IA. https://siecledigital.fr/2026/05/27/comment-certains-sites-continuent-de-gagner-du-trafic-malgre-les-changements-de-google/
- [I] Conséquence : un site d'articles génériques (« quand planter les tomates ») est condamné. Un **outil interactif qui calcule une réponse locale à partir de données réelles** est le format le plus résistant : l'IA ne peut pas donner la statistique de gel de *ma* commune sans source, et une source citée = un clic possible.

## 2. Niches évaluées
| Idée | Concurrence FR | Verdict |
|---|---|---|
| Calculateur levain / pourcentage boulanger | Saturé : miniwebtool, calculover, breadhydration.pages.dev (fermes de calculateurs multilingues) | ❌ |
| Calendrier de semis générique mois par mois | Saturé : jardiner-malin, La Poste, prix-pose, DRAAF… tous non localisés | ❌ tel quel |
| **Date de dernière gelée de ma commune + calendrier de semis calé dessus** | Pas d'outil FR à la commune trouvé. Existant : cartes nationales anciennes (normales 1951-1980 chez Météo-Villes), quelques moyennes de grandes villes dans des articles, un calculateur miniwebtool basé sur les zones USDA (inadapté à la France) | ✅ créneau sous-exploité |

Sources de la ligne retenue :
- [F] Les calendriers reconnaissent eux-mêmes qu'ils ignorent « la date réelle des dernières gelées dans votre commune ». https://www.webvilles.net/?p=4187
- [F] Cartes de référence encore basées sur 1951-1980. https://www.meteo-paris.com/actualites/premieres-gelees-de-la-saison-et-le-froid-en-octobre
- [F] La date de dernier gel a reculé de ~3 semaines en 30 ans (Strasbourg : 22 avril sur 1951-80 → 3 avril sur 2000-09) : les repères anciens et les Saints de glace sont obsolètes. https://www.tameteo.com/actualites/actualite/un-episode-de-gel-est-il-encore-possible-ces-prochaines-semaines.html
- [F] Les jardiniers réclament des données plutôt que des dictons et citent des pages climatologiques de station (forum Futura). https://forums.futura-sciences.com/jardinage/948093-planter-tomates.html
- [F] Calculateur concurrent basé sur les zones USDA. https://miniwebtool.com/fr/frost-date-calculator/
- [F] Une méthode courante : prendre la date « sans risque » plutôt que la moyenne (moyenne + ~2 semaines). https://www.lesoleil.com/vivre/horticulture/2024/05/11/quand-vont-ils-finalement-partir-mes-semis-KI2CN7KKMZBQDPCKJGENIQXUSY/
- [F] Définition standard : dernière Tn sous abri ≤ 0 °C (DREAL Normandie). https://www.normandie.developpement-durable.gouv.fr/IMG/pdf/20230213_date-moy-derniere-gelee-v02.pdf
- [H] Volume de recherche : pas d'outil de mots-clés accessible ici (Google Trends / Keyword Planner bloqués). Forte saisonnalité attendue février–mai (requêtes « saints de glace », « quand planter tomates », « dernières gelées »). À valider dans Search Console après lancement.

## 3. Données
- [F] Météo-France publie en open data les **données climatologiques de base quotidiennes** de toutes les stations depuis leur ouverture, par département, en csv.gz (fichiers « RR-T-Vent » : pluie, températures, vent). https://www.data.gouv.fr/datasets/donnees-climatologiques-de-base-quotidiennes
- [F] Métadonnées des stations (14 729 stations). https://www.data.gouv.fr/datasets/67792c7d376ab98b62b5a83f
- [F] Accès programmatique via l'API data.gouv.fr (exemple R). https://www.r-bloggers.com/2023/12/meteo-france-open-data-2/
- [H] Licence Ouverte Etalab 2.0 → réutilisation libre avec mention de la source. À confirmer sur la page du jeu.
- [F] Contrainte : depuis mon espace de travail, data.gouv.fr est **bloqué** (liste blanche réseau). Contournement prévu : traitement dans **GitHub Actions** (accès Internet libre), reproductible et rafraîchi chaque année.

## 4. Données agronomiques (décalages semis ↔ dernière gelée)
- [F] Groupes rustique / semi-rustique / sensible / très sensible, avec décalages en semaines avant/après la dernière gelée moyenne : Purdue (HO-186-W), UNH, Utah State, U. Idaho, U. Maryland.
  - https://www.extension.purdue.edu/extmedia/HO/HO-186-W.pdf
  - https://extension.unh.edu/resource/growing-vegetables-when-plant-your-vegetable-garden-fact-sheet
  - https://extension.usu.edu/yardandgarden/research/suggested-vegetable-planting-dates-for-utah.pdf
- [I] Ces décalages relatifs sont transposables (physiologie des plantes), contrairement aux dates absolues. Je les croiserai avec des sources françaises (DRAAF, chambres d'agriculture, GNIS) avant publication.

## 5. Technique et hébergement
- [F] Cloudflare Pages : bande passante illimitée gratuite, 500 builds/mois. Netlify : passé au système de crédits (≈15–30 Go effectifs). Vercel Hobby : usage non commercial seulement. https://guptadeepak.com/tools/top-5-static-site-hosting-jamstack-platforms-2026/ · https://htmlpub.com/blog/netlify-alternatives
- Choix [I] : **site statique** (générateur maison en Node, zéro framework côté client), données précalculées en JSON, hébergé sur **Cloudflare Pages**, code sur **GitHub**.

## 6. Juridique (France)
- [F] Mentions légales : désormais art. 1-1 LCEN (loi SREN 2024). Un particulier non professionnel peut ne publier que les coordonnées de l'hébergeur s'il s'est identifié auprès de lui. https://www.simonnetavocat.fr/mentions-legales-dun-site-internet-obligations-sanctions-et-modele/ · https://cms.law/fr/fra/legal-updates/le-defaut-de-mentions-legales-peut-conduire-a-la-condamnation-penale-de-l-rsquo-editeur-du-site
- [F] Mesure d'audience sans consentement possible si finalité strictement limitée et conditions CNIL respectées ; la plupart des grosses offres (GA) n'entrent pas dans l'exemption. https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience · https://cnil.fr/en/node/677
- [F] AI Act art. 50 applicable depuis le 2 août 2026 ; un texte généré par IA publié pour informer le public sur un sujet d'intérêt général doit être signalé, sauf relecture humaine et responsabilité éditoriale. https://artificialintelligenceact.eu/transparency-rules-article-50/ · https://www.morganlewis.com/ru/blogs/sourcingatmorganlewis/2026/08/eu-ai-acts-transparency-rules-what-went-into-effect-on-2-august
- [I] Jardinage ≠ « intérêt public » au sens strict, mais je signale quand même l'usage d'IA (page « Méthode » + pied de page) : coût nul, confiance accrue.

## 7. Ce qui fait réussir un petit site (synthèse)
- [F] Pages qui démontrent une expertise et des résultats réels battent les gros sites. https://www.ranktracker.com/fr/blog/small-websites-win-against-big-brands-seo/
- [I] Leviers retenus : données uniques (calcul propre), une page utile par ville (données réellement différentes), outil partageable, présence dans les communautés jardinage (forums, Reddit, groupes), lien vers et depuis l'écosystème open data (data.gouv.fr « réutilisations »).

## Limites de cette recherche
- Pas d'outil de volumes de mots-clés ni d'estimation de trafic concurrents (Semrush/Ahrefs payants, non disponibles). → À demander si utile (cf. budget).
- Plusieurs sources secondaires (blogs SEO) : fiabilité moyenne, utilisées seulement pour la tendance.
