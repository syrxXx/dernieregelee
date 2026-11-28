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
| Domaine .fr | ~10 €/an | à demander | — |

### Registre des assets et dépendances
| Élément | Source | Licence |
|---|---|---|
| Données climatologiques quotidiennes | Météo-France via data.gouv.fr | Licence Ouverte 2.0 (à confirmer) |

### Temps
Session 1 : ~1 h, 0 interruption.
