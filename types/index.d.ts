export type Member = {
  busy: number
  desc: string
  acts: string[]
  icon?: 'cherche' | 'modifie' | 'lance' | 'pense'
  start: number
  end?: number
  status?: 'completed' | 'failed' | 'stopped'
  path: number[][]  // points de passage (pieds : x, y)
  moveAt: number    // début de la marche (ms), peut être dans le futur (arrivée du matin)
  at: string        // où il va : 'desk', 'pause', 'debrief', 'seat', et pour Claude 'claude', 'head', 'visit', 'door'
  debrief?: boolean // en route ou chez le manager pour le compte rendu
  seat?: number     // place à la table de réunion
  model?: string    // modèle du dernier lancement : bureau en or (Opus) ou en argent (Sonnet)
  // Claude seulement
  on?: boolean      // en train de travailler (écran allumé)
  ask?: boolean     // attend ta réponse devant ta porte
  visit?: boolean   // monte te voir
}

declare module 'claude-code' {
  interface PluginState {
    'myco-equipe': {
      team: Shaped<Record<string, Member>>
      ids: Record<string, string>
      tick: number
      reports: Record<string, string>
      open: string
    }
  }
}
