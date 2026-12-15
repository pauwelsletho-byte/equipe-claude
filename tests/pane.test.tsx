import { expect, mock, test } from 'claude-code/testing'

const PANE = { plugin: 'myco-equipe', component: 'Pane', requestId: 'myco-equipe',
  props: { title: "L'équipe", isFocused: false, bodyColumns: 90, placement: 'dock', scroll: { offset: 0, bodyRows: 40 }, view: {} } } as const

const svgOf = async (ui: any) => String((await ui.find({ type: 'Svg' }))?.props?.source ?? '')
const start = async ($: any, on: any) => {
  mock.clock(on)
  on('command.register', () => ({ value: { command: 'equipe' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
}
// un état déjà là (comme après un rechargement)
const seed = (on: any, team: Record<string, unknown>, reports: Record<string, string> = {}) => {
  mock.clock(on)
  on('state.get', (_: any, e: any, next: any) => (e.key === 'team' ? { value: { value: { shape: 'team-4', value: team }, version: 1 } } : e.key === 'reports' ? { value: { value: reports, version: 1 } } : next(e)))
}

test('début de journée : le bureau se dessine, les agents arrivent par l’entrée, chacun a son nom et son rôle', async ($, on) => {
  await start($, on)
  const term = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await term.find({ type: 'Text', text: /s'affiche sur le web/ })).toBeTruthy()
  await term.unmount()
  for (const surface of ['desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    const svg = await svgOf(ui)
    for (const n of ['testeur', 'gardien-archi', 'sécurité', 'documentaliste', 'client', 'intérim', 'vérificateur', 'trieur', 'suivi', 'facteur', 'classeur', 'archiviste']) expect(svg.includes(`>${n}</text>`)).toBe(true)
    expect(svg.includes('Appelé avant de corriger un bug')).toBe(true) // rôle au survol d'un bureau
    expect(svg.includes('class="p arr"')).toBe(true)                  // ils attendent dehors avant d'entrer
    expect((svg.match(/@keyframes w\d+/g) ?? []).length > 10).toBe(true)
    // ils suivent les couloirs : jamais de trajet en diagonale (à travers les bureaux)
    for (const k of svg.match(/@keyframes w\d+\{(?:[^{}]*\{[^}]*\})*\}/g) ?? []) {
      const pts = [...k.matchAll(/translate\((-?\d+)px,(-?\d+)px\)/g)].map(m => [+m[1]!, +m[2]!])
      for (let i = 1; i < pts.length; i++) expect(pts[i]![0] === pts[i - 1]![0] || pts[i]![1] === pts[i - 1]![1]).toBe(true)
    }
    expect(svg.length < 131072).toBe(true)
    await ui.unmount()
  }
})

test('deux agents lancés ensemble se retrouvent en réunion, et Claude mène la réunion', async ($, on) => {
  mock.clock(on)
  let k = 0
  on('agent.spawn', () => ({ model: 'm', agentId: 'a' + ++k }))
  await $.agent.spawn({ subagentType: 'designer', description: 'Avis sur la barre', prompt: 'x' } as any)
  await $.agent.spawn({ subagentType: 'client', description: 'Essaie la barre', prompt: 'x' } as any)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const svg = await svgOf(ui)
  expect((svg.match(/En réunion depuis/g) ?? []).length).toBe(2)
  expect(svg.includes('Mène la réunion')).toBe(true)
  await ui.unmount()
})

test('après 5 s de réunion de lancement, chacun retourne à son bureau', async ($, on) => {
  const clock = mock.clock(on)
  let k = 0
  on('agent.spawn', () => ({ model: 'm', agentId: 'a' + ++k }))
  await $.agent.spawn({ subagentType: 'designer', description: 'Avis', prompt: 'x' } as any)
  await $.agent.spawn({ subagentType: 'client', description: 'Essai', prompt: 'x' } as any)
  await clock.advance(30000)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const svg = await svgOf(ui)
  expect((svg.match(/En réunion depuis/g) ?? []).length).toBe(0)
  expect((svg.match(/Au travail depuis/g) ?? []).length).toBe(2)
  await ui.unmount()
})

test('un agent qui a échoué vient au compte rendu avec un « ! » et la tête basse ; son compte rendu se lit dans le panneau', async ($, on) => {
  seed(on, { comptable: { busy: 0, desc: '', acts: [], start: 1, end: 2, status: 'failed', debrief: true, path: [[138, 54]], moveAt: 0, at: 'debrief' } }, { comptable: 'TVA : 2 écarts' })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const svg = await svgOf(ui)
  expect(svg.includes('translate(138,40)')).toBe(true) // pieds en (138, 54), un pixel plus bas
  expect(svg.includes('vient faire son compte rendu')).toBe(true)
  expect(await ui.find({ type: 'Button', text: /Voir le compte rendu/ })).toBeTruthy()
  await ui.unmount()
})

test('au rechargement, un agent resté sur un ancien trajet est remis à sa place', async ($, on) => {
  mock.clock(on)
  let once = true // l'état d'avant le rechargement, lu une seule fois
  on('state.get', (_: any, e: any, next: any) => { if (e.key === 'team' && once) { once = false; return { value: { value: { shape: 'team-4', value: { designer: { busy: 0, desc: '', acts: [], start: 1, path: [[150, 40]], moveAt: 0, at: 'pause' } } }, version: 1 } } } return next(e) })
  on('command.register', () => ({ value: { command: 'equipe' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_: any, e: any) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true } as any)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const svg = await svgOf(ui)
  expect(svg.includes('translate(150,')).toBe(false)
  await ui.unmount()
})

test('le bureau dit le modèle : argent pour Sonnet, or pour Opus (et toujours or pour Claude)', async ($, on) => {
  mock.clock(on)
  on('agent.spawn', (_: any, e: any) => ({ model: e.subagentType === 'testeur' ? 'claude-sonnet-5-5' : 'claude-opus-5-5', agentId: 'a-' + e.subagentType }))
  const ui0 = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await svgOf(ui0)).includes('#C3C9D1')).toBe(false) // personne n'a encore été lancé : bois, sauf Claude en or
  expect((await svgOf(ui0)).includes('#E3B53C')).toBe(true)
  await ui0.unmount()
  await $.agent.spawn({ subagentType: 'testeur', description: 'Tests', prompt: 'x' } as any)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await svgOf(ui)).includes('#C3C9D1')).toBe(true)
  await ui.unmount()
})

test('réunion de toute l’équipe : ceux lancés « Réunion : … » restent à la table ronde jusqu’à la fin', async ($, on) => {
  const clock = mock.clock(on)
  let k = 0
  on('agent.spawn', () => ({ model: 'm', agentId: 'r' + ++k }))
  for (const n of ['testeur', 'designer', 'chercheur', 'trieur', 'archiviste']) await $.agent.spawn({ subagentType: n, description: 'Réunion : idées pour l’équipe', prompt: 'x' } as any)
  await clock.advance(60000)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const svg = await svgOf(ui)
  expect((svg.match(/En réunion depuis/g) ?? []).length).toBe(5)
  expect(svg.includes('Mène la réunion')).toBe(true)
  await ui.unmount()
})

test('en réunion, un agent générique qui joue un rôle (« Réunion : trieur ») s’assoit à la place de ce rôle', async ($, on) => {
  mock.clock(on)
  let k = 0
  on('agent.spawn', () => ({ model: 'm', agentId: 'g' + ++k }))
  await $.agent.spawn({ subagentType: 'general-purpose', description: 'Réunion : trieur', prompt: 'x' } as any)
  await $.agent.spawn({ subagentType: 'general-purpose', description: 'Réunion : gardien-archi', prompt: 'x' } as any)
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const svg = await svgOf(ui)
  expect(svg.includes('trieur · Courrier\nEn réunion')).toBe(true)
  expect(svg.includes('gardien-archi · Qualité\nEn réunion')).toBe(true)
  await ui.unmount()
})
