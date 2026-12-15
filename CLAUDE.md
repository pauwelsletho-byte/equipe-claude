# Bureau de l'équipe (plugin myco-equipe)

Ce dépôt est le bureau pixel art que Letho utilise dans toutes ses discussions Claude Code.

## Publier une modification (sinon les autres discussions ne la voient pas)
1. `claude plugin test .` doit passer.
2. Monter la version dans `.claude-plugin/plugin.json` à chaque changement publié (0.2.0 → 0.3.0…) : les discussions ne récupèrent une nouvelle copie que si la version change.
3. Pousser sur `main` (avec l'accord de Letho) : c'est `main` que chargent les autres discussions.
4. Les projets qui utilisent le bureau ont `"autoUpdate": true` sur la marketplace `bureau-equipe` (dépôt `pauwelsletho-byte/equipe-claude`) dans leur `.claude/settings.json` : une nouvelle discussion prend la dernière version. Une discussion déjà ouverte se met à jour avec `claude plugin marketplace update bureau-equipe` puis `claude plugin update myco-equipe@bureau-equipe`, et un redémarrage.

La marketplace s'appelle `bureau-equipe` (et non plus `equipe-claude`) : claude.ai gardait une ancienne copie figée en 0.1.0 sous l'ancien nom, impossible à supprimer. Sur claude.ai, l'ajouter par le lien GitHub `pauwelsletho-byte/equipe-claude`, jamais par un fichier.
