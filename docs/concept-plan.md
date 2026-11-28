# Concept, périmètre et plan — v1 (28/11/2026)

## Concept
**Nom de travail : « Dernière gelée »** (domaine visé : `dernieregelee.fr`, repli `quandsemer.fr`).

- **Pour qui** : jardiniers amateurs de France métropolitaine (potager, balcon), débutants comme confirmés, qui se demandent « est-ce que je peux sortir mes tomates ? ».
- **Ce que ça apporte** : je tape ma commune → j'obtiens la date de dernière gelée **calculée sur les 30 derniers hivers** (1996-2025) à la station Météo-France la plus proche, avec le risque (1 an sur 2, 1 sur 5, 1 sur 10), la première gelée d'automne, et un **calendrier de semis/plantation personnalisé** pour ~30 légumes. Export du calendrier dans l'agenda du téléphone (.ics).
- **Différence** : données locales récentes et sourcées au lieu de dictons, de zones USDA ou de cartes 1951-1980 ; honnêteté sur l'incertitude (distance et altitude de la station, gel au sol vs sous abri).
- **Action visée** : obtenir son calendrier (recherche + export .ics) et revenir au printemps ; secondairement partager.
- **Ton** : clair, concret, chaleureux, sans jargon ; chaque chiffre a sa source.

## Arborescence V1
- `/` Accueil = l'outil (recherche commune, résultat, calendrier)
- `/ville/<slug>/` ~100 pages (préfectures + grandes villes) : statistiques, graphique 30 ans, calendrier
- `/legumes/` + `/legumes/<slug>/` ~30 fiches courtes (groupe de rusticité, décalage, source)
- `/methode/` calcul, données, limites, usage de l'IA
- `/a-propos/`, `/mentions-legales/`, `/confidentialite/`, `/plan-du-site/`, 404

## Ce que je ne ferai pas (V1)
Comptes utilisateurs, forum, newsletter, prévisions météo en temps réel, Outre-mer, lune/biodynamie, articles de blog génériques, publicité, traduction, application mobile.

## Technique
- Générateur statique maison (Node 22, zéro dépendance client lourde), JS natif < 30 Ko pour l'outil.
- Données : GitHub Actions télécharge Météo-France (data.gouv.fr), calcule les statistiques par station → JSON compacts versionnés. Communes : fichier précalculé (nom, CP, coordonnées) embarqué, aucune requête tierce depuis le navigateur.
- Hébergement : Cloudflare Pages (gratuit, HTTPS, déploiement à chaque push). Code : GitHub.
- Mesure d'audience : sans cookie et conforme à l'exemption CNIL (choix final à vérifier : Cloudflare Web Analytics gratuit vs Plausible ~9 €/mois UE).

## Objectifs chiffrés et définition de « fini »
**Fini (V1)** = toutes les pages de l'arborescence en ligne sur le domaine en HTTPS, outil fonctionnel pour 100 % des communes de métropole, données et décalages sourcés, pages légales, sitemap soumis, Lighthouse mobile ≥ 95/100/100/100, WCAG 2.2 AA vérifié (axe + clavier + lecteur d'écran), 0 lien cassé.

| Jalon | Date |
|---|---|
| Pipeline de données + prototype navigable (accueil + résultat) | 2 déc. 2026 |
| Test utilisateur n°1 (toi + 2-3 proches) | 5 déc. |
| Site complet en préproduction | 13 déc. |
| Mise en ligne + Search Console | 16 déc. |
| Promotion communautés (avant la saison des semis) | janv.–fév. 2027 |

| Traction (honnête pour un domaine neuf) | Cible 31 mars 2027 |
|---|---|
| Pages indexées | ≥ 90 % |
| Impressions Google / mois (mars) | ≥ 5 000 |
| Clics / mois (mars) | ≥ 300 |
| Visiteurs uniques / mois (mars) | ≥ 500 |
| Exports .ics | ≥ 50 |
| Liens entrants naturels | ≥ 3 |
Test d'expérience : ≥ 80 % des testeurs trouvent leur date en < 30 s ; compréhension du site en 5 s ≥ 4/5.
(Repères : estimations, pas de données de trafic concurrent disponibles. Révision prévue en février.)

## Plans (résumé)
- **Contenu** : textes rédigés par moi (IA), relus par toi pour les fiches légumes ; aucun chiffre sans source.
- **SEO** : une requête cible par page (« date dernière gelée Lyon »), données structurées (Dataset, BreadcrumbList), sitemap, maillage villes proches, réutilisation déclarée sur data.gouv.fr.
- **Accessibilité** : HTML sémantique, graphiques doublés d'un tableau, contrastes AA, `prefers-reduced-motion`, tests axe + Pa11y en CI, lecteur d'écran (toi, VoiceOver/TalkBack).
- **Tests** : unitaires sur le calcul (cas connus), Lighthouse CI, vérif liens ; tests humains guidés à chaque jalon.
- **Assets** : icônes SVG dessinées par moi, polices système (aucune police externe), pas de photos.
- **Promotion** : forums jardinage (Futura, Au jardin), Reddit r/jardinage, LinuxFr (journal open data), data.gouv.fr réutilisation, jardins partagés / associations ; au bon moment (fin janvier).
- **Dépenses** : domaine ~10 €/an. Le reste gratuit. Option : Plausible 9 €/mois.
