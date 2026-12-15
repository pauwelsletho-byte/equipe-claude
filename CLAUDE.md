# Bureau de l'équipe (plugin myco-equipe)

Ce dépôt est le bureau pixel art que Letho utilise dans toutes ses discussions Claude Code.

## Publier une modification (sinon les autres discussions ne la voient pas)
1. `claude plugin test .` doit passer.
2. Monter la version dans `.claude-plugin/plugin.json` à chaque changement publié (0.2.0 → 0.3.0…) : les discussions ne récupèrent une nouvelle copie que si la version change.
3. Pousser sur `main` (avec l'accord de Letho) : c'est `main` que chargent les autres discussions.
4. Les projets qui utilisent le bureau ont `"autoUpdate": true` sur la marketplace `equipe-claude` dans leur `.claude/settings.json` : une nouvelle discussion prend la dernière version. Une discussion déjà ouverte se met à jour avec `claude plugin marketplace update equipe-claude` puis `claude plugin update myco-equipe@equipe-claude`, et un redémarrage.
