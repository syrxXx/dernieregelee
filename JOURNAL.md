# Journal d'expérience

## Session 1 — 28/11/2026 (recherche + concept)
**Fait seul** : recherche (13 requêtes web), tests d'accès réseau, choix du concept, rédaction de `docs/recherche.md` et `docs/concept-plan.md`, dépôt git local.

### Décisions
- Sujet : outil « date de dernière gelée par commune + calendrier de semis ». Raison : créneau non couvert en FR, données ouvertes uniques, format outil résistant aux réponses IA (voir recherche §1-2).
- Statique + Cloudflare Pages + GitHub Actions. Raison : coût 0, rapide, et Actions contourne mon blocage réseau vers data.gouv.fr.
- Période 1996-2025 plutôt que normales 1991-2020 : refléter le climat récent (recul du gel documenté).

### Points de friction (utilisateur Pro)
1. **Réseau de l'espace de travail sur liste blanche** : data.gouv.fr, open-meteo bloqués → impossible de télécharger les données moi-même. Contournement : GitHub Actions. Aurait aidé : accès sortant aux portails open data publics.
2. **Pas de compte GitHub relié** (`list_repos` : « no GitHub account linked ») → je ne peux pas pousser le code. L'espace de travail n'est pas persistant entre sessions : sans GitHub, risque de perte.
3. **Aucun outil de volumes de mots-clés** : demande de recherche de mots-clés traitée qualitativement.
4. WebFetch de data.gouv.fr en erreur serveur → infos des fichiers via résultats de recherche.

### Dépenses
| Poste | Montant | Statut | ROI |
|---|---|---|---|
| Domaine dernieregelee.fr (OVH, 3 ans) | 18,70 € TTC | acheté par l'utilisateur | — |

### Registre des assets et dépendances
| Élément | Source | Licence |
|---|---|---|
| Données climatologiques quotidiennes | Météo-France via data.gouv.fr | Licence Ouverte 2.0 (à confirmer) |

### Temps
Session 1 : ~1 h, 0 interruption.

## Session 1 (suite) — 28/11/2026 19:30
- Utilisateur : particulier non professionnel ; mesure d'audience = Cloudflare Web Analytics (gratuit).
- Domaine : dernieregelee.fr chez OVH, 3 ans, 18,70 € TTC (renouvellement 7,79 € HT/an). Aucune option d'hébergement OVH (inutile : Cloudflare Pages).
- Dépôt GitHub syrxXx/dernieregelee créé par l'utilisateur. Lecture OK, **push refusé (403)** : l'application Claude GitHub n'est pas installée sur le dépôt.
- Friction : l'utilisateur a d'abord ajouté un connecteur MCP personnalisé (Copilot), puis cherché un compte « claude » à inviter comme collaborateur. Le bon chemin (connecteur GitHub prêt à l'emploi + application GitHub Claude) n'est pas évident pour un abonné Pro. Risque réel : inviter un inconnu nommé « Claude » avec droits d'écriture.
- Friction : le formulaire Cloudflare trouvé en premier était une demande de démo commerciale, pas l'inscription.

## Session 1 (suite) — 28/11/2026 20:00 : données et prototype
- GitHub Actions : téléchargement Météo-France + communes OK. 1er run échoué à l'étape « commit » (dépôt modifié entre-temps) → ajout `concurrency` + `pull --rebase`. 2e run OK.
- **1 620 stations** retenues (≥ 20 printemps complets 1996-2025). 96 pages villes, 31 légumes, 135 pages.
- Contrôle de vraisemblance (médiane 1re gelée d'automne, 0 °C) vs repères publiés (tameteo, périodes plus anciennes) : Strasbourg 2 nov. (publié 20 oct.), Lyon 18 nov. (6 nov.), Bordeaux 26 nov. (9 nov.), Paris-Montsouris 4 déc. (9 nov.). Écart systématique de 1–3 semaines, cohérent avec une période plus récente et une station urbaine (Montsouris). Strasbourg dernière gelée médiane 10 avr. vs 3 avr. publié (2000-09) : cohérent.
- Prototype testé en local (Chrome headless, mobile 390 px) : recherche, résultat, calendrier, aucune erreur JS. Bug corrigé : axe du graphique inversé.
- Décision en attente : l'utilisateur veut des volumes de mots-clés avant d'acheter le domaine (Trends + Ubersuggest demandés). Domaine pas encore acheté.
- Friction : aucun outil de mots-clés accessible depuis l'espace de travail → délégué à l'utilisateur.
- Incertitude juridique notée : Cloudflare Web Analytics n'est pas dans la liste CNIL des outils exemptés ; sans cookie, mais un script lit des infos du terminal. À revérifier avant lancement.

## Vérification mots-clés (28/11 19:55, faite par l'utilisateur)
- Google Trends FR 5 ans : « saints de glace » écrase tout (pic chaque mai, max en 2026) ; « quand planter tomates » faible mais visible chaque printemps ; « dernières gelées », « calendrier semis », « gelées tardives » ≈ 0. Requêtes associées : données insuffisantes.
- Ubersuggest (sans compte) : « dernières gelées » 10/mois (KD 18) ; « date dernière gelée » aucune donnée (KD 12) ; une requête (probablement « quand planter les tomates ») 8,1 k/mois, KD 31. Courbe incohérente (pic en octobre) : fiabilité faible, ordre de grandeur seulement.
- **Décision** : le vocabulaire « dernière gelée » n'est pas recherché. Le besoin s'exprime par « quand planter… » et « saints de glace ». On garde l'outil et les données, on change le nom, le domaine et l'angle des pages : accueil « quand planter », page phare « Saints de glace : risque réel de gel après le 13 mai chez vous » (calculée par station), fiches légumes titrées « Quand planter les tomates ».
- Domaine dernieregelee.fr **non acheté** (bonne chose). Nouveau domaine proposé : quandplanter.fr.
