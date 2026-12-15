---
description: "Grande réunion : toute l'équipe autour de la table ronde, chacun dit comment rendre chaque autre agent le plus utile possible"
---

Organise une réunion de toute l'équipe. $ARGUMENTS

Au programme : voir comment rendre chaque agent le plus utile possible, vu par chacun des autres agents, et proposer si besoin des changements à ses instructions ou à son code. Letho et toi validez ensuite ensemble.

1. Liste les fiches des agents du projet : `.claude/agents/*.md`. S'il n'y en a pas, dis-le et arrête-toi.
2. Lance **en même temps** (tous les appels Agent dans un seul message) chaque agent qui a une fiche, avec son propre type d'agent et la description « Réunion : rendre chaque agent plus utile » (le mot « Réunion » en tête les garde assis à la table jusqu'à la fin). Si son type d'agent n'existe pas dans cette discussion (fiches dans un autre dépôt), lance à la place un agent générique avec la description « Réunion : <nom de l'agent> » (le bureau l'assoit à la place de ce rôle), et ajoute en tête de sa consigne : « Tu es <nom de l'agent> : lis ta fiche <chemin> et tiens ce rôle. » Donne à chacun cette consigne :
   « Réunion d'équipe. Lis toutes les fiches de `.claude/agents/` (et le code qu'elles citent si tu en as besoin). Depuis ton métier, et vu de ta place dans l'équipe, dis pour chaque autre agent comment il pourrait t'être et nous être plus utile : ce qui manque, ce qui est flou, ce qui se chevauche avec un autre, ce qu'il devrait te passer ou attendre de toi. Pour chaque idée, propose le changement précis de ses instructions (ou de son code) : la phrase à ajouter, à retirer ou à remplacer. Au plus 3 idées par agent, les plus utiles d'abord, en commençant chaque idée par le nom de l'agent visé. Ne modifie aucun fichier. »
3. Quand tous ont répondu, fais la synthèse pour Letho, agent par agent : les idées regroupées avec qui les propose, les doublons fusionnés, les contradictions signalées, le changement proposé mot pour mot, et ta recommandation (garder ou non).
4. Ne modifie aucune fiche ni aucun code avant d'avoir validé ensemble avec Letho. Ensuite, applique seulement ce qui a été validé.
