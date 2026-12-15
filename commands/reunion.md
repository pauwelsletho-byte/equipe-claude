---
description: "Grande réunion : toute l'équipe autour de la table ronde, chacun propose comment améliorer les autres agents"
---

Organise une réunion de toute l'équipe pour améliorer les agents. $ARGUMENTS

1. Liste les fiches des agents du projet : `.claude/agents/*.md`. S'il n'y en a pas, dis-le et arrête-toi.
2. Lance **en même temps** (tous les appels Agent dans un seul message) chaque agent qui a une fiche, avec son propre type d'agent et la description « Réunion : idées pour l'équipe » (le mot « Réunion » en tête les garde assis à la table jusqu'à la fin). Donne à chacun cette consigne :
   « Réunion d'équipe. Lis toutes les fiches de `.claude/agents/`. Depuis ton métier, propose pour chaque autre agent (et pour toi) au plus 3 améliorations concrètes de sa fiche : ce qui manque, ce qui est flou, ce qui se chevauche avec un autre agent. Une ligne par idée, en commençant par le nom de l'agent visé. Ne modifie aucun fichier. »
3. Quand tous ont répondu, fais la synthèse pour Letho, agent par agent : les idées regroupées, les doublons fusionnés, les contradictions signalées, et ta recommandation (garder ou non).
4. Ne modifie aucune fiche avant l'accord de Letho. Ensuite, applique seulement les idées qu'il a validées.
