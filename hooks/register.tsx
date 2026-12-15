import { atom, read, update } from 'claude-code'
import type { Register, EngineInterface } from 'claude-code'
import type { Member } from '../types'

const PANE = 'myco-equipe'
const TITLE = "L'équipe"

/* ---------- L'équipe ---------- */
const TEAMS: Record<string, [string, string][]> = {
  qualite: [['testeur', '#3FA34D'], ['gardien-archi', '#2F6FD6'], ['reproducteur', '#E8862A'], ['securite', '#5B6B7A']],
  atelier: [['codeur-ui', '#E86F8E'], ['codeur-bug', '#9C6B3C'], ['eclaireur', '#1FA5A0'], ['autre', '#C8443A']],
  conseil: [['designer', '#E05A9C'], ['comptable', '#E3B321'], ['client', '#4FA3E0'], ['documentaliste', '#8A5CD6']],
  prospection: [['chercheur', '#2E9E7A'], ['verificateur', '#B5A33A'], ['redacteur', '#D9603B'], ['relecteur', '#6B7FD7']],
  courrier: [['trieur', '#C9792E'], ['suivi', '#3A8FB7'], ['facteur', '#D4A017'], ['classeur', '#7E9C4A'], ['archiviste', '#8C6E4E']],
}
const TEAM_OF: Record<string, string> = {}
const CAP: Record<string, string> = { letho: '#6E4326', claude: '#D97757' }
for (const [t, ms] of Object.entries(TEAMS)) for (const [n, c] of ms) { TEAM_OF[n] = t; CAP[n] = c }
const NAMES = Object.values(TEAMS).flat().map(x => x[0])
const LABEL: Record<string, string> = { autre: 'intérim', securite: 'sécurité', eclaireur: 'éclaireur', redacteur: 'rédacteur', verificateur: 'vérificateur' }
const TEAM_LABEL: Record<string, string> = { qualite: 'Qualité', atelier: 'Atelier', conseil: 'Conseil', prospection: 'Prospection', courrier: 'Courrier' }
const FUMEURS = ['reproducteur', 'eclaireur', 'codeur-bug', 'autre']
const ROLE: Record<string, string> = {
  testeur: "Lance les vérifications : tests, scénarios à 390 px.\nAppelé avant de pousser un changement de l'appli.",
  'gardien-archi': "Vérifie que le code respecte les modules (Stock, Argent, Numeros…).\nAppelé avant de pousser un changement de l'appli.",
  reproducteur: 'Reproduit un bug avant toute correction.\nAppelé avant de corriger un bug.',
  securite: 'Cherche les failles : connexion, droits, Supabase.\nAppelé quand on touche la sécurité, et avant une grande étape.',
  'codeur-ui': "Petits changements d'interface, captures avant/après.\nSur consigne précise.",
  'codeur-bug': "Corrige un petit bug déjà prouvé : test qui échoue, puis correction.",
  eclaireur: 'Trouve où est une chose dans le gros fichier.\nAppelé pour chercher.',
  autre: "Poste d'intérim : les agents génériques (exploration, plan…).",
  designer: "Juge les écrans avec les principes d'Apple, maquette avant le code.\nAppelé quand un écran change.",
  comptable: "Vérifie les calculs d'argent à la main (HT, TVA, TTC, résultat).\nAppelé quand on touche factures, TVA ou résultat.",
  client: "Joue un producteur qui essaie l'appli et dit ce qui est pratique ou pénible.\nAppelé quand l'organisation ou un écran change.",
  documentaliste: "Met à jour CLAUDE.md et l'architecture.\nAppelé en fin de séance.",
  chercheur: 'Trouve de nouveaux prospects pros dans la zone.\nAppelé quand on veut de nouveaux clients.',
  redacteur: 'Prépare les mails de contact et de relance (brouillons).\nAppelé après le chercheur.',
  relecteur: 'Relit chaque mail avant validation : règles, ton, infos vérifiées.\nAppelé après le rédacteur.',
  verificateur: 'Vérifie chaque prospect avant le premier mail : ouvert, site, email public.\nAppelé après le chercheur.',
  trieur: "Classe les mails reçus et signale l'urgent et les STOP.\nAppelé quand des mails arrivent.",
  suivi: 'Met à jour les étapes et sort les relances du jour.\nAppelé après un envoi ou une réponse.',
  facteur: 'Prépare l’envoi après ton « envoie », puis le note.\nN’envoie jamais lui-même.',
  classeur: 'Range ta boîte Gmail selon le plan validé : libellés, archives, pubs à la corbeille.\nAppelé après ton accord.',
  archiviste: 'Fait l’inventaire de ton Drive et propose un rangement.\nNe déplace rien.',
}

/* ---------- Le plan (pixels fins, coordonnées des pieds) ---------- */
const W = 288, H = 312
type Room = { id: string; x: number; y: number; w: number; h: number; floor: string; door: number[]; label: string }
// étage : direction en haut, salle de réunion au centre entourée du couloir, équipes à gauche et à droite, Courrier, Pause et Terrasse en bas
const ROOMS: Room[] = [
  { id: 'patron', x: 0, y: 16, w: 94, h: 46, floor: 'bois', door: [70, 62], label: 'Letho · patron' },
  { id: 'manager', x: 98, y: 16, w: 98, h: 46, floor: 'moquette', door: [140, 62], label: 'Claude · manager' },
  { id: 'entree', x: 200, y: 16, w: 88, h: 46, floor: 'carrelage', door: [244, 62], label: 'Entrée' },
  { id: 'qualite', x: 0, y: 72, w: 64, h: 72, floor: 'bois', door: [64, 112], label: 'Qualité' },
  { id: 'atelier', x: 0, y: 148, w: 64, h: 72, floor: 'bois2', door: [64, 188], label: 'Atelier' },
  { id: 'conseil', x: 224, y: 72, w: 64, h: 72, floor: 'bois', door: [224, 112], label: 'Conseil' },
  { id: 'prospection', x: 224, y: 148, w: 64, h: 72, floor: 'bois2', door: [224, 188], label: 'Prospection' },
  { id: 'reunion', x: 78, y: 76, w: 132, h: 140, floor: 'moquette', door: [144, 76], label: 'Salle de réunion' },
  { id: 'courrier', x: 0, y: 232, w: 104, h: 80, floor: 'bois', door: [90, 232], label: 'Courrier' },
  { id: 'pause', x: 108, y: 232, w: 112, h: 80, floor: 'damier', door: [164, 232], label: 'Pause' },
  { id: 'terrasse', x: 224, y: 232, w: 64, h: 80, floor: 'dehors', door: [224, 242], label: 'Terrasse' },
]
const room = (id: string) => ROOMS.find(r => r.id === id)!
// le couloir : une boucle autour de la salle de réunion
const TOP = 66, BOT = 226, LEFT = 70, RIGHT = 218
// grande table ronde : 22 places autour, la première (en haut, côté porte) est celle de Claude
const TABLE = { cx: 144, cy: 146, r: 34 }
const RING = Array.from({ length: 22 }, (_, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 22; return [Math.round(TABLE.cx + 46 * Math.cos(a) - 6), Math.round(TABLE.cy + 46 * Math.sin(a) + 7)] })
// les places du haut d'abord (plus près de la porte), en alternant gauche et droite
const SEATS = [1, 21, 2, 20, 3, 19, 4, 18, 5, 17, 6, 16, 7, 15, 8, 14, 9, 13, 10, 12, 11].map(k => RING[k]!)
const CAFE = [[118, 256], [134, 254], [176, 256], [192, 254], [118, 276], [140, 280], [182, 276], [200, 280], [126, 302], [142, 302], [178, 300], [200, 300]]
const CLOPE = [[232, 262], [252, 256], [268, 268], [244, 288]]
const DEBRIEF_AT = [[138, 52], [146, 58], [124, 60], [100, 58]] // devant le bureau du manager
const SPEED = 36 // pixels par seconde
const DEBRIEF = 2500, VISIT = 3000, MEET_MS = 5000, BRIEF = 5000
const REUNION = /^réunion/i // tâche lancée par /reunion : reste à la table jusqu'à la fin

const deskOf = (n: string) => { const r = room(TEAM_OF[n] ?? 'atelier'), k = (TEAMS[TEAM_OF[n] ?? 'atelier'] ?? []).findIndex(x => x[0] === n), cols = r.w >= 90 ? 3 : 2, row = Math.floor(k / cols); return { x: r.x + 6 + (k % cols) * 28, top: r.y + 24 + row * 32, row, r } }

/* Où mène une destination : son point sur la boucle, puis le chemin jusqu'à la place */
type Loc = { lane: number[]; inner: number[][] }
function loc(n: string, at: string, m?: Member): Loc {
  if (at === 'desk') {
    const d = deskOf(n), r = d.r, [dx, dy] = r.door, sx = d.x + 2, sy = d.top - 2, y0 = r.y, ax = r.x + 32
    // porte sur le côté (équipes de gauche et de droite) : on entre par l'allée entre les deux rangées de bureaux
    if (dx === r.x || dx === r.x + r.w) {
      const lane = [dx === r.x ? RIGHT : LEFT, dy!]
      return { lane, inner: d.row === 0 ? [[ax, dy!], [ax, y0 + 8], [sx, y0 + 8], [sx, sy]] : [[ax, dy!], [sx, dy!], [sx, sy]] }
    }
    return { lane: [dx!, y0 > TOP ? BOT : TOP], inner: d.row === 0 ? [[dx!, y0], [dx!, y0 + 8], [sx, y0 + 8], [sx, sy]] : [[dx!, y0], [dx!, y0 + 8], [ax, y0 + 8], [ax, y0 + 40], [sx, y0 + 40], [sx, sy]] }
  }
  if (at === 'pause') {
    const f = FUMEURS.indexOf(n)
    if (f >= 0) { const [x, y] = CLOPE[f]!; return { lane: [164, BOT], inner: [[164, 232], [164, 242], [x!, 242], [x!, y!]] } } // la terrasse, par la pause
    const [x, y] = CAFE[NAMES.filter(k => !FUMEURS.includes(k)).indexOf(n) % CAFE.length]!
    return { lane: [164, BOT], inner: [[164, 232], [164, 246], [x!, 246], [x!, y!]] }
  }
  if (at === 'debrief') { const [x, y] = DEBRIEF_AT[(m?.seat ?? 0) % DEBRIEF_AT.length]!; return { lane: [140, TOP], inner: [[140, 62], [140, y!], [x!, y!]] } }
  if (at === 'seat') {
    const [x, y] = SEATS[(m?.seat ?? 0) % SEATS.length]!
    // moitié haute : on descend droit sur sa place ; moitié basse : on fait le tour par le côté, puis on remonte
    if (y! <= TABLE.cy + 7) return { lane: [144, TOP], inner: [[144, 76], [144, 88], [x!, 88], [x!, y!]] }
    const side = x! < TABLE.cx - 6 ? 80 : 198
    return { lane: [144, TOP], inner: [[144, 76], [144, 88], [side, 88], [side, 208], [x!, 208], [x!, y!]] }
  }
  if (at === 'claude') return { lane: [140, TOP], inner: [[140, 62], [140, 42], [114, 42], [114, 44]] }
  if (at === 'head') { const [x, y] = RING[0]!; return { lane: [144, TOP], inner: [[144, 76], [144, 88], [x!, 88], [x!, y!]] } } // en bout de table, côté porte
  if (at === 'visit') return { lane: [70, TOP], inner: [[70, 62], [70, 48]] }
  if (at === 'door') return { lane: [70, TOP], inner: [] }
  return { lane: [RIGHT, TOP], inner: [[244, TOP], [244, 62], [244, 22]] } // 'entree' : la porte est à droite de la boucle, on la rejoint par le couloir du haut
}
// position sur la boucle (sens des aiguilles d'une montre depuis le coin haut gauche)
const LW = RIGHT - LEFT, LH = BOT - TOP, PER = 2 * (LW + LH)
const sOf = ([x, y]: number[]) => y === TOP ? x! - LEFT : x === RIGHT ? LW + (y! - TOP) : y === BOT ? LW + LH + (RIGHT - x!) : 2 * LW + LH + (BOT - y!)
const ptOf = (s: number): number[] => { s = ((s % PER) + PER) % PER; return s <= LW ? [LEFT + s, TOP] : s <= LW + LH ? [RIGHT, TOP + s - LW] : s <= 2 * LW + LH ? [RIGHT - (s - LW - LH), BOT] : [LEFT, BOT - (s - 2 * LW - LH)] }
function lanes(a: number[], b: number[]): number[][] {
  const sa = sOf(a), sb = sOf(b), fw = ((sb - sa) % PER + PER) % PER, dir = fw <= PER / 2 ? 1 : -1, len = dir > 0 ? fw : PER - fw
  const corners = [0, LW, LW + LH, 2 * LW + LH].filter(c => { const d = ((dir > 0 ? c - sa : sa - c) % PER + PER) % PER; return d > 0 && d < len })
  corners.sort((c1, c2) => (((dir > 0 ? c1 - sa : sa - c1) % PER + PER) % PER) - (((dir > 0 ? c2 - sa : sa - c2) % PER + PER) % PER))
  return [a, ...corners.map(ptOf), b]
}
const len = (p: number[][]) => p.slice(1).reduce((s, q, k) => s + Math.abs(q[0]! - p[k]![0]!) + Math.abs(q[1]! - p[k]![1]!), 0)
function posAt(m: Member, now: number): number[] {
  let d = Math.max(0, (now - m.moveAt) / 1000) * SPEED
  for (let k = 1; k < m.path.length; k++) {
    const a = m.path[k - 1]!, b = m.path[k]!, l = Math.abs(b[0]! - a[0]!) + Math.abs(b[1]! - a[1]!)
    if (d <= l) { const t = l ? d / l : 1; return [Math.round(a[0]! + (b[0]! - a[0]!) * t), Math.round(a[1]! + (b[1]! - a[1]!) * t)] }
    d -= l
  }
  return m.path[m.path.length - 1]!
}
const walking = (m: Member, now: number) => (now - m.moveAt) / 1000 * SPEED < len(m.path)
const dedup = (p: number[][]) => p.filter((q, k) => k === 0 || q[0] !== p[k - 1]![0] || q[1] !== p[k - 1]![1])
// envoie un personnage vers une destination, depuis là où il est
function go(n: string, m: Member, at: string, now: number): Member {
  const to = { ...m, at }, from = loc(n, m.at, m), dest = loc(n, at, to), here = posAt(m, now)
  // en route : on repart de la boucle la plus proche (là où il allait) ; arrivé : on ressort par où on est entré
  const out = walking(m, now) ? (onLoop(here) ? [here] : [here, from.lane]) : [here, ...[...from.inner].reverse().slice(1), from.lane]
  return { ...to, path: dedup([...out, ...lanes(out[out.length - 1]!, dest.lane).slice(1), ...dest.inner]), moveAt: now }
}
const onLoop = ([x, y]: number[]) => ((y === TOP || y === BOT) && x! >= LEFT && x! <= RIGHT) || ((x === LEFT || x === RIGHT) && y! >= TOP && y! <= BOT)
const fresh = (n: string): Member => { const l = loc(n, 'pause'); return { busy: 0, desc: '', acts: [], start: 0, path: [l.inner[l.inner.length - 1]!], moveAt: 0, at: 'pause' } }
const freshClaude = (): Member => ({ busy: 0, desc: '', acts: [], start: 0, path: [[114, 44]], moveAt: 0, at: 'claude' })
const all = (t: Record<string, Member>) => ({ ...Object.fromEntries(NAMES.map(n => [n, t[n] ?? fresh(n)])), claude: t.claude ?? freshClaude() }) as Record<string, Member>
// où doit être Claude maintenant
const claudeAt = (t: Record<string, Member>) => { const c = t.claude!; return c.ask ? 'door' : c.visit ? 'visit' : NAMES.some(n => t[n]!.busy > 0 && t[n]!.seat !== undefined) ? 'head' : 'claude' }
function placeClaude(t: Record<string, Member>, now: number): Record<string, Member> { const c = t.claude!, at = claudeAt(t); return at === c.at ? t : { ...t, claude: go('claude', c, at, now) } }

/* ---------- Dessin ---------- */
type Grid = (string | undefined)[][]
const grid = (w: number, h: number, fill?: string): Grid => Array.from({ length: h }, () => Array(w).fill(fill))
function paths(g: Grid, ox = 0, oy = 0): string {
  const by: Record<string, string> = {}
  g.forEach((row, y) => { for (let x = 0; x < row.length;) { const c = row[x]; let n = 1; while (x + n < row.length && row[x + n] === c) n++; if (c) by[c] = (by[c] ?? '') + `M${x + ox} ${y + oy}h${n}v1h-${n}z`; x += n } })
  return Object.entries(by).map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join('')
}
const sh = (hex: string, k: number) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('')
const art = (rows: string[], pal: Record<string, string>): Grid => rows.map(r => [...r].map(ch => pal[ch]))
const rectG = (g: Grid, x: number, y: number, w: number, h: number, c: string | undefined) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (g[y + j] && x + i >= 0 && x + i < g[0]!.length) g[y + j]![x + i] = c }
const stamp = (g: Grid, x: number, y: number, a: Grid) => a.forEach((r, j) => r.forEach((c, i) => { if (c && g[y + j] && x + i >= 0 && x + i < g[0]!.length) g[y + j]![x + i] = c }))
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// sols en motifs (léger) ; murs et meubles en pixels
const PAT = `<defs>
<pattern id="bois" width="31" height="7" patternUnits="userSpaceOnUse"><rect width="31" height="7" fill="#C29468"/><rect width="31" height="1" fill="#A97C52"/><rect x="13" y="1" width="1" height="6" fill="#AF8257"/></pattern>
<pattern id="bois2" width="31" height="7" patternUnits="userSpaceOnUse"><rect width="31" height="7" fill="#B98A5E"/><rect width="31" height="1" fill="#9E7249"/><rect x="21" y="1" width="1" height="6" fill="#A57A50"/></pattern>
<pattern id="moquette" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#7C8CA2"/><rect width="1" height="1" fill="#6F7F95"/><rect x="2" y="2" width="1" height="1" fill="#6F7F95"/></pattern>
<pattern id="carrelage" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#CBC5BB"/><rect width="4" height="4" fill="#D9D4CC"/><rect x="4" y="4" width="4" height="4" fill="#D9D4CC"/></pattern>
<pattern id="damier" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#D8CBB5"/><rect width="8" height="8" fill="#E6DCCB"/><rect x="8" y="8" width="8" height="8" fill="#E6DCCB"/></pattern>
<pattern id="dehors" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#ACA598"/><rect width="8" height="8" fill="#B9B2A6"/><rect x="8" y="8" width="8" height="8" fill="#B9B2A6"/></pattern>
<pattern id="herbe" width="11" height="7" patternUnits="userSpaceOnUse"><rect width="11" height="7" fill="#6DAA4F"/><rect x="3" y="2" width="1" height="1" fill="#5C9442"/><rect x="8" y="5" width="1" height="1" fill="#5C9442"/></pattern>
<pattern id="open" width="17" height="17" patternUnits="userSpaceOnUse"><rect width="17" height="17" fill="#A9B1BB"/><rect x="5" y="3" width="1" height="1" fill="#9AA3AE"/><rect x="12" y="11" width="1" height="1" fill="#9AA3AE"/></pattern>
</defs>`
let DECOR = ''
function decor(): string {
  if (DECOR) return DECOR
  const g = grid(W, H), WALL = '#5A4334', PLANT = art(['..ll..', '.lLLl.', 'lLLLLl', '.lLLl.', '..pp..', '.pppp.', '.pppp.', '..pp..'], { l: '#5FAE4E', L: '#3F8A3A', p: '#A0522D' })
  for (let y = 0; y < 16; y++) for (let x = 0; x < W; x++) g[y]![x] = y < 14 ? (x % 24 < 1 ? '#4E3B2E' : '#6B5444') : '#3B2C22'
  for (const wx of [8, 40, 66, 110, 214, 240, 264]) { rectG(g, wx, 2, 20, 10, '#3B2C22'); rectG(g, wx + 1, 3, 18, 8, '#A8D8EC'); rectG(g, wx + 1, 3, 18, 2, '#CBEAF6'); rectG(g, wx + 9, 3, 1, 8, '#3B2C22'); rectG(g, wx, 11, 20, 1, '#E8DCC8') }
  for (const r of ROOMS) {
    const c = r.id === 'manager' || r.id === 'reunion' ? '#9CC9DE' : WALL
    if (r.id !== 'terrasse') {
      if (r.y + r.h < H) rectG(g, r.x, r.y + r.h, r.w, 2, c)
      if (r.x > 0) rectG(g, r.x - 2, r.y, 2, r.h, c)
      if (r.x + r.w < W) rectG(g, r.x + r.w, r.y, 2, r.h, c)
    }
    if (r.y > 16) rectG(g, r.x, r.y - 2, r.w, 2, c)
    const [dx, dy] = r.door
    if (dx === r.x) rectG(g, dx - 2, dy! - 6, 2, 12, undefined); else if (dx === r.x + r.w) rectG(g, dx, dy! - 6, 2, 12, undefined); else rectG(g, dx! - 6, dy! - 2, 12, 2, undefined)
  }
  rectG(g, 236, 2, 16, 14, '#3B2C22'); rectG(g, 237, 3, 14, 13, '#A8D8EC'); rectG(g, 243, 3, 2, 13, '#3B2C22'); rectG(g, 235, 18, 18, 6, '#7A5240')
  rectG(g, 4, 18, 22, 22, '#6B4A33'); for (const sy of [22, 29, 36]) { rectG(g, 5, sy - 3, 20, 3, '#3F7FBF'); rectG(g, 9, sy - 3, 3, 3, '#D9534F'); rectG(g, 16, sy - 3, 2, 3, '#F0C24B'); rectG(g, 5, sy, 20, 1, '#4A3324') }
  rectG(g, 30, 50, 44, 10, '#8E3B3B'); rectG(g, 31, 51, 42, 8, '#A44C4C'); stamp(g, 84, 26, PLANT)
  stamp(g, 206, 22, PLANT); stamp(g, 274, 22, PLANT) // entrée
  // pause : comptoir, machine à café, canapé, petites tables, plantes
  rectG(g, 112, 234, 40, 7, '#8A5B3D'); rectG(g, 112, 234, 40, 2, '#B07A52'); rectG(g, 118, 231, 6, 3, '#E8E8E8')
  rectG(g, 204, 232, 10, 13, '#3A3A3A'); rectG(g, 206, 234, 6, 3, '#7FD36B'); rectG(g, 207, 239, 4, 4, '#222222')
  rectG(g, 120, 302, 40, 4, '#5B7FA6'); rectG(g, 120, 298, 40, 4, '#4A6B8F'); rectG(g, 118, 298, 2, 8, '#4A6B8F'); rectG(g, 160, 298, 2, 8, '#4A6B8F')
  for (const [tx, ty] of [[152, 266], [186, 286]]) { rectG(g, tx!, ty!, 10, 6, '#B07A52'); rectG(g, tx! + 4, ty! + 6, 2, 3, '#5E3B27') }
  stamp(g, 210, 296, PLANT); stamp(g, 166, 234, PLANT)
  rectG(g, 220, 236, 4, 12, undefined) // passage vers la terrasse
  // terrasse : banc, cendrier, buisson
  rectG(g, 232, 300, 28, 4, '#8A5B3D'); rectG(g, 232, 304, 2, 3, '#5E3B27'); rectG(g, 258, 304, 2, 3, '#5E3B27')
  rectG(g, 272, 274, 4, 8, '#6A6A6A'); rectG(g, 271, 273, 6, 2, '#888888')
  stamp(g, 266, 236, art(['.gGg.', 'gGgGg', 'GgGgG', 'gGgGg', '.gGg.'], { g: '#4E8F3A', G: '#3D7A2D' }))
  for (const [px, py] of [[80, 80], [202, 80], [80, 206], [202, 206]]) stamp(g, px!, py!, PLANT) // salle de réunion
  const disc = (dy: number, r: number, c: string) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); rectG(g, TABLE.cx - w, TABLE.cy + j + dy, 2 * w, 1, c) } }
  disc(2, TABLE.r, '#7A4E34'); disc(0, TABLE.r, '#B07A52'); disc(0, TABLE.r - 4, '#BC8660') // table ronde : ombre, plateau, reflet
  const floors = `<rect y="16" width="${W}" height="${H - 16}" fill="url(#open)"/>` + ROOMS.map(r => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="url(#${r.floor})"/>`).join('') + `<rect x="282" y="232" width="6" height="80" fill="url(#herbe)"/>`
  return (DECOR = PAT + floors + paths(g))
}

/* Personnage 12×16 */
const BODY = ['....cccc....', '..cCCCCCCc..', '.cCCWWCCCCc.', 'cCCWWWCCWWCc', 'cCCCWCCCWWCc', 'cCCCCCCCCCCc', '.dddddddddd.', '...SSSSSS...', '...SESSES...', '...SSppSS...', '..aSSSSSSa..', '..aSSSSSSa..', '...SSSSSS...']
const LEGS = [['...SS..SS...', '...SS..SS...', '...ff..ff...'], ['..SS....SS..', '..SS....SS..', '..ff....ff..'], ['....SSSS....', '....SSSS....', '....ffff....']]
const pal = (cap: string) => ({ c: sh(cap, 0.65), C: cap, W: '#FFFFFF', d: sh(cap, 0.45), S: '#F3E6D0', E: '#2B2118', p: '#E7B9A6', a: '#E9D8BD', f: '#5A4636' })
const legs = (k: number, cap: string) => { const g = grid(12, 16); stamp(g, 0, 13, art(LEGS[k]!, pal(cap))); return paths(g) }
function person(n: string, walk: boolean, extra: string, crown = false): string {
  const cap = CAP[n] ?? '#6E4326'
  const feet = walk ? `<g class="l0">${legs(1, cap)}</g><g class="l1">${legs(2, cap)}</g>` : legs(0, cap)
  const c = crown ? paths(art(['y.y.y.', 'yyyyyy', 'yRyyBy'], { y: '#F5C542', R: '#D23B3B', B: '#3B7BD2' }), 3, -3) : ''
  return `<g class="${walk ? 'pas' : 'zen'}">${paths(art(BODY, pal(cap)))}${feet}${c}${extra}</g>`
}
const MUG = '<g class="vap"><path fill="#E2E2E2" d="M10 6h1v1h-1z"/></g>' + paths(art(['MMM.', 'MkMm', 'MMMm', 'MMM.'], { M: '#FFFFFF', k: '#6B3E1F', m: '#DADADA' }), 9, 10)
const CIG = '<path fill="#FFFFFF" d="M10 11h3v1h-3z"/><path fill="#FF6A2B" d="M13 11h1v1h-1z"/><g class="fum"><path fill="#CFCFCF" d="M14 9h1v1h-1zM15 7h1v1h-1zM14 5h1v1h-1z"/></g>'
// bulles : un cadre blanc et un pictogramme 5×5
const ICONS: Record<string, string[]> = {
  ok: ['....g', '...g.', 'g.g..', '.g...', '.....'], ko: ['..r..', '..r..', '..r..', '.....', '..r..'], ask: ['.bbb.', 'b...b', '...b.', '..b..', '..b..'],
  cherche: ['.kk..', 'k..k.', 'k..k.', '.kk..', '...kk'], modifie: ['....k', '...kk', '..kk.', '.kk..', 'k....'],
  lance: ['kkkkk', 'k.g.k', 'kg..k', 'k...k', 'kkkkk'], pense: ['.....', '.....', 'k.k.k', '.....', '.....'],
}
const bubble = (ic: string) => paths(art(['.wwwwwww.', 'wwwwwwwww', 'wwwwwwwww', 'wwwwwwwww', 'wwwwwwwww', 'wwwwwwwww', '.wwwwwww.', '..ww.....', '..w......'], { w: '#FFFFFF' }), 8, -10)
  + paths(art(ICONS[ic] ?? ICONS.pense!, { g: '#3FA34D', r: '#D23B3B', b: '#2F6FD6', k: '#3B2C22' }), 10, -9)
const tag = (x: number, y: number, s: string) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="3.4" font-weight="700" fill="#3B2C22"${s.length * 1.9 > 25 ? ' textLength="25" lengthAdjust="spacingAndGlyphs"' : ''}>${s}</text>`
const plate = (x: number, y: number, s: string, light = false) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="4" font-weight="800" fill="${light ? '#FFFFFF' : '#3B2C22'}" opacity=".85">${s}</text>`
// le bureau dit le modèle : or pour Opus, argent pour Sonnet, bois sinon (plateau, reflet, caisson, tiroir, poignée)
const WOOD: Record<string, string[]> = { bois: ['#B07A52', '#C89068', '#8A5B3D', '#7A4E34', '#D9B38C'], or: ['#E3B53C', '#F7DC7C', '#C2932A', '#A67C22', '#FFF0B0'], argent: ['#C3C9D1', '#E6EAEE', '#9CA3AD', '#868D97', '#F4F6F8'] }
const metal = (model?: string) => (/opus/i.test(model ?? '') ? 'or' : /sonnet/i.test(model ?? '') ? 'argent' : 'bois')
function deskSvg(x: number, top: number, cap: string, on: boolean, kind = 'bois'): { chair: string; front: string } {
  const g = grid(24, 19), [t, hl, body, dr, knob] = WOOD[kind]!
  rectG(g, 0, 8, 24, 3, t!); rectG(g, 0, 8, 24, 1, hl!); rectG(g, 1, 11, 22, 6, body!); rectG(g, 15, 12, 7, 4, dr!); g[14]![18] = knob
  rectG(g, 3, 13, 6, 2, cap); rectG(g, 1, 17, 2, 1, '#5E3B27'); rectG(g, 21, 17, 2, 1, '#5E3B27')
  rectG(g, 14, 0, 9, 7, '#20242C'); rectG(g, 15, 1, 7, 5, on ? '#2E7FC0' : '#3A3F4A'); rectG(g, 17, 7, 3, 1, '#20242C'); rectG(g, 4, 8, 8, 1, '#E8E8E8')
  const screen = on ? `<g class="ecran"><path fill="#9FE3FF" d="M16 2h4v1h-4zM16 4h3v1h-3z"/><path fill="#7FD37F" d="M18 3h3v1h-3z"/></g>` : ''
  const ch = grid(10, 8); rectG(ch, 0, 0, 10, 8, '#2E3440'); rectG(ch, 1, 1, 8, 6, '#434C5E')
  return { chair: `<g transform="translate(${x + 3},${top - 12})">${paths(ch)}</g>`, front: `<g transform="translate(${x},${top - 8})">${paths(g)}${screen}</g>` }
}
const CSS = `<style>
@keyframes pas{0%,49.9%{opacity:1}50%,100%{opacity:0}}
.pas .l0{animation:pas .36s infinite}.pas .l1{animation:pas .36s infinite reverse}
@keyframes vap{0%{transform:translateY(0);opacity:.9}100%{transform:translateY(-4px);opacity:0}}
.vap,.fum{animation:vap 1.6s linear infinite}.fum{animation-duration:2.2s}
@keyframes ecran{0%,100%{opacity:1}50%{opacity:.35}}.ecran{animation:ecran .8s steps(2) infinite}
@keyframes souffle{0%,100%{transform:translateY(0)}50%{transform:translateY(-.6px)}}.zen{animation:souffle 3s ease-in-out infinite}
@keyframes app{to{opacity:1}}.arr{opacity:0}
.p:hover{filter:brightness(1.18)}
</style>`

// tâche de fond : un rechargement du plugin l'interrompt, sans erreur
const bg = (p: Promise<unknown>) => { p.catch(() => {}) }
const dur = (ms: number) => (ms < 60e3 ? Math.round(ms / 1e3) + ' s' : Math.round(ms / 60e3) + ' min')
function info(n: string, m: Member, now: number): string {
  if (n === 'claude') return 'Claude · manager\n' + (m.ask ? 'Attend ta réponse devant ta porte' : m.visit ? 'Monte te voir' : m.at === 'head' ? 'Mène la réunion' : m.on ? 'Au travail' : 'À son bureau')
  const head = `${LABEL[n] ?? n} · ${TEAM_LABEL[TEAM_OF[n] ?? ''] ?? ''}`
  if (m.busy > 0) return [head, `${m.seat !== undefined ? 'En réunion' : 'Au travail'} depuis ${dur(now - m.start)}`, m.desc, ...(m.acts.length ? ['› ' + m.acts[m.acts.length - 1]] : [])].filter(Boolean).join('\n')
  if (m.debrief) return `${head}\n${m.status === 'completed' ? 'A fini' : m.status === 'failed' ? 'A échoué' : 'A été arrêté'} : vient faire son compte rendu`
  return `${head}\nEn pause${m.end ? ' · dernière tâche ' + (m.status === 'completed' ? 'finie' : 'pas finie') + ' en ' + dur(m.end - m.start) : ''}`
}

function scene(t: Record<string, Member>, now: number): string {
  const L: { y: number; s: string }[] = [], moving: string[] = [], keys: string[] = []
  // postes des équipes, avec leur nom et leur rôle au survol
  for (const n of NAMES) {
    const d = deskOf(n), m = t[n]!, ds = deskSvg(d.x, d.top, CAP[n]!, m.busy > 0 && m.at === 'desk' && !walking(m, now), metal(m.model))
    L.push({ y: d.top - 3, s: ds.chair }, { y: d.top + 9, s: `<g><title>${esc(`Bureau de ${LABEL[n] ?? n}\n${ROLE[n] ?? ''}`)}</title>${ds.front}${tag(d.x + 12, d.top + 15, LABEL[n] ?? n)}</g>` })
  }
  const c = t.claude!, pd = deskSvg(40, 46, '#6E4326', false), md = deskSvg(112, 46, '#D97757', !!c.on && c.at === 'claude', 'or') // Claude tourne sur Opus
  L.push({ y: 43, s: pd.chair }, { y: 55, s: pd.front }, { y: 43, s: md.chair }, { y: 55, s: md.front })
  L.push({ y: 44, s: `<g class="p" transform="translate(46,29)"><title>Letho · le patron</title>${person('letho', false, '', true)}</g>` })
  ;[...NAMES, 'claude'].forEach((n, i) => {
    const m = t[n]!, title = `<title>${esc(info(n, m, now))}</title>`
    if (walking(m, now)) {
      const tot = len(m.path), el = (now - m.moveAt) / 1000
      let acc = 0
      const frames = m.path.map((q, k) => { if (k) acc += Math.abs(q[0]! - m.path[k - 1]![0]!) + Math.abs(q[1]! - m.path[k - 1]![1]!); return `${(acc / tot * 100).toFixed(2)}%{transform:translate(${q[0]}px,${q[1]! - 15}px)}` }).join('')
      keys.push(`@keyframes w${i}{${frames}}`)
      const late = el < 0 // arrivée du matin : il attend dehors
      moving.push(`<g class="p${late ? ' arr' : ''}" style="animation:w${i} ${(tot / SPEED).toFixed(2)}s linear ${(-el).toFixed(2)}s both${late ? `,app .01s linear ${(-el).toFixed(2)}s forwards` : ''}">${title}${person(n, true, '')}</g>`)
    } else {
      const [x, y] = m.path[m.path.length - 1]!
      const extra = n === 'claude' ? (m.ask ? bubble('ask') : '')
        : m.debrief ? bubble(m.status === 'completed' ? 'ok' : 'ko')
        : m.busy > 0 ? bubble(m.seat !== undefined ? 'pense' : m.icon ?? 'pense')
        : FUMEURS.includes(n) ? CIG : MUG
      const sad = m.debrief && m.status !== 'completed' ? 1 : 0
      L.push({ y: y!, s: `<g class="p" transform="translate(${x},${y! - 15 + sad})">${title}${person(n, false, extra)}</g>` })
    }
  })
  const labels = ROOMS.map(r => plate(r.x + r.w / 2, r.id === 'entree' ? r.y + r.h - 4 : r.y + 6, r.label, r.floor === 'moquette')).join('')
  const body = L.sort((a, b) => a.y - b.y).map(x => x.s).join('') + moving.join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" shape-rendering="crispEdges">${CSS.replace('</style>', keys.join('') + '</style>')}${decor()}${body}${labels}</svg>`
}

/* ---------- État ---------- */
const team = atom({ plugin: 'myco-equipe', key: 'team' } as const, {}, { shape: 'team-4' })
const ids = atom({ plugin: 'myco-equipe', key: 'ids' } as const, {})
const tick = atom({ plugin: 'myco-equipe', key: 'tick' } as const, 0)
const reports = atom({ plugin: 'myco-equipe', key: 'reports' } as const, {})
const open = atom({ plugin: 'myco-equipe', key: 'open' } as const, '')

const norm = (t: string) => (NAMES.includes(t) ? t : 'autre')
function act(e: Record<string, unknown>): string {
  const s = (k: string) => (typeof e[k] === 'string' ? (e[k] as string) : '')
  const what = s('description') || s('command') || s('file_path').split('/').pop() || s('pattern') || s('query') || s('url')
  return (String(e.tool) + (what ? ' · ' + what : '')).replace(/\s+/g, ' ').slice(0, 60)
}
const iconOf = (tool: string): Member['icon'] => /^(Read|Grep|Glob|WebFetch|WebSearch|ToolSearch)$/.test(tool) ? 'cherche' : /^(Edit|Write|NotebookEdit)$/.test(tool) ? 'modifie' : tool === 'Bash' ? 'lance' : 'pense'

// redessine quand chacun est arrivé, pour remettre la profondeur en ordre
async function settle($: EngineInterface, t: Record<string, Member>) {
  const now = Date.now(), wait = Math.max(0, ...Object.values(t).map(m => m.moveAt - now + len(m.path) / SPEED * 1000))
  if (wait > 0) { await $.clock.sleep(wait + 150); await update($, tick, k => k + 1) }
}
// change l'équipe, replace Claude si besoin, puis redessine à l'arrivée
async function change($: EngineInterface, f: (t: Record<string, Member>, now: number) => Record<string, Member>) {
  let out: Record<string, Member> = {}
  await update($, team, t => (out = placeClaude(f(all(t), Date.now()), Date.now())))
  bg(settle($, out))
  return out
}
async function debrief($: EngineInterface, n: string) {
  const t = await read($, team), m = t[n]
  if (m) await $.clock.sleep(Math.max(0, m.moveAt - Date.now() + len(m.path) / SPEED * 1000) + DEBRIEF)
  await change($, (t, now) => { const a = t[n]!; return a.debrief && a.busy === 0 ? { ...t, [n]: { ...go(n, { ...a, debrief: false }, 'pause', now), seat: undefined } } : t })
}

// réunion de lancement : 5 s autour de la table une fois tout le monde assis, puis chacun à son bureau
async function brief($: EngineInterface) {
  const t = await read($, team), at = (m: Member) => m.moveAt + len(m.path) / SPEED * 1000
  const seated = Object.values(t).filter(m => m.busy > 0 && !m.debrief && m.seat !== undefined && !REUNION.test(m.desc))
  await $.clock.sleep(Math.max(0, ...seated.map(m => at(m) - Date.now())) + BRIEF)
  await change($, (t, now) => {
    const out = { ...t }
    for (const k of NAMES) { const a = out[k]!; if (a.busy > 0 && !a.debrief && a.seat !== undefined && !REUNION.test(a.desc)) out[k] = { ...go(k, a, 'desk', now), seat: undefined } }
    return out
  })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'equipe', description: "Ouvre le bureau de l'équipe de sous-agents" })
    // début de journée : si personne n'est encore là, ils arrivent un par un par l'entrée
    const t0 = await read($, team)
    if (!Object.keys(t0).length) {
      const now = Date.now(), door = (at: number): Member => ({ busy: 0, desc: '', acts: [], start: 0, path: [[244, 22]], moveAt: at, at: 'entree' })
      const t: Record<string, Member> = { claude: go('claude', door(now), 'claude', now) }
      NAMES.forEach((n, k) => { t[n] = go(n, door(now), 'pause', now); t[n] = { ...t[n]!, path: [[244, 18], ...t[n]!.path], moveAt: now + 900 + k * 650 } })
      t.claude = { ...t.claude!, path: [[244, 18], ...t.claude!.path] }
      await update($, team, () => t)
      bg(settle($, t))
    } else {
      // rechargement (le plan a pu changer) : chacun est remis directement à sa place, sans trajet
      const end = (n: string, m: Member) => { const L = loc(n, m.at, m); return L.inner.length ? L.inner[L.inner.length - 1]! : L.lane }
      await update($, team, t => Object.fromEntries(Object.entries(t).map(([n, m]) => [n, { ...m, path: [end(n, m)], moveAt: 0 }])))
    }
    bg($.ui.open({ id: PANE, title: TITLE }))
    return next(e)
  })

  on('command.run', { command: 'equipe' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: "Bureau de l'équipe ouvert." }
  })

  // Claude : écran allumé pendant qu'il travaille
  on('turn.start', async ($, e, next) => { if (!e.agentId) await change($, t => ({ ...t, claude: { ...t.claude!, on: true } })); return next(e) })
  on('turn.complete', async ($, e, next) => { if (!(e as { agentId?: string }).agentId) await change($, t => ({ ...t, claude: { ...t.claude!, on: false } })); return next(e) })

  // tu m'écris : je monte te voir, puis je redescends
  on('prompt.submit', async ($, e, next) => {
    await change($, t => ({ ...t, claude: { ...t.claude!, ask: false, visit: true } }))
    bg((async () => {
      const c = (await read($, team)).claude
      await $.clock.sleep((c ? Math.max(0, c.moveAt - Date.now() + len(c.path) / SPEED * 1000) : 0) + VISIT)
      await change($, t => ({ ...t, claude: { ...t.claude!, visit: false } }))
    })())
    return next(e)
  })

  on('agent.spawn', async ($, e, next) => {
    // un agent générique qui joue un rôle en réunion (« Réunion : testeur ») prend la place de ce rôle
    const role = REUNION.test(e.description || '') ? NAMES.find(k => (e.description || '').split(/[\s:·]+/).includes(k)) : undefined
    const n = NAMES.includes(e.subagentType || '') ? e.subagentType! : role ?? norm(e.subagentType || '')
    await change($, (t, now) => {
      const m0 = t[n]!, m: Member = { ...m0, busy: m0.busy + 1, desc: e.description || '', acts: [], icon: 'pense', start: now, end: undefined, status: undefined, debrief: false }
      if (m0.busy) return { ...t, [n]: m }
      // réunion : plusieurs agents lancés presque en même temps
      const mates = NAMES.filter(k => k !== n && t[k]!.busy > 0 && now - t[k]!.start < MEET_MS)
      if (!mates.length) return { ...t, [n]: { ...go(n, m, 'desk', now), seat: undefined } } // seat : place du compte rendu d'avant
      const used = new Set(NAMES.map(k => t[k]!.seat).filter(s => s !== undefined)), free = () => SEATS.findIndex((_, s) => !used.has(s))
      const out = { ...t }
      for (const k of mates) if (out[k]!.seat === undefined) { const s = free(); used.add(s); out[k] = go(k, { ...out[k]!, seat: s }, 'seat', now) }
      const s = free(); used.add(s); out[n] = go(n, { ...m, seat: s }, 'seat', now)
      return out
    })
    if (Object.values(all(await read($, team))).some(m => m.busy > 0 && !m.debrief && m.seat !== undefined)) bg(brief($))
    const r = await next(e)
    if (r.agentId) await update($, ids, m => ({ ...m, [r.agentId as string]: n }))
    if (r.model) await update($, team, t => { const a = all(t); return { ...a, [n]: { ...a[n]!, model: r.model } } })
    return r
  })

  on('tool.call', async ($, e, next) => {
    if (e.agentId) {
      const line = act(e as unknown as Record<string, unknown>), map = await read($, ids)
      let n = map[e.agentId]
      if (!n) {
        const t = all(await read($, team)), free = NAMES.filter(k => t[k]!.busy > 0 && !Object.values(map).includes(k))
        n = free.sort((a, b) => t[b]!.start - t[a]!.start)[0]
        if (n) await update($, ids, m => ({ ...m, [e.agentId as string]: n! }))
      }
      // chaque écriture redessine la scène (et recharge son cadre interactif) : seulement quand le pictogramme change
      const ic = iconOf(String(e.tool)), now = Date.now(), cur = n ? (await read($, team))[n] : undefined
      if (n && cur?.icon !== ic) {
        await update($, team, t => { const a = all(t); return { ...a, [n!]: { ...a[n!]!, acts: [...a[n!]!.acts, line].slice(-2), icon: ic } } })
      }
      return next(e)
    }
    // une question pour toi : j'attends devant ta porte
    const tool = String(e.tool), input = e as unknown as { ask?: string }
    if (tool === 'AskUserQuestion') {
      await change($, t => ({ ...t, claude: { ...t.claude!, ask: true } }))
      const r = await next(e)
      await change($, t => ({ ...t, claude: { ...t.claude!, ask: false } }))
      return r
    }
    if (tool === 'WrapUp' && input.ask) await change($, t => ({ ...t, claude: { ...t.claude!, ask: true } }))
    return next(e)
  })

  // fin de tâche : compte rendu au manager (✓ ou !), puis la pause
  on('agent.report', async ($, e, next) => {
    const n = (await read($, ids))[e.agentId] ?? norm(e.subagentType || '')
    if (e.text) await update($, reports, r => ({ ...r, [n]: e.text.slice(0, 6000) }))
    const t = await change($, (t, now) => {
      const a = t[n]!, b = Math.max(0, a.busy - 1)
      if (b > 0) return { ...t, [n]: { ...a, busy: b } }
      const pris = new Set(NAMES.filter(k => k !== n && t[k]!.debrief).map(k => t[k]!.seat)), place = Math.max(0, DEBRIEF_AT.findIndex((_, i) => !pris.has(i)))
      return { ...t, [n]: go(n, { ...a, busy: 0, end: now, status: e.status, seat: place, debrief: true }, 'debrief', now) }
    })
    if (t[n]?.busy === 0) bg(debrief($, n))
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e), { Box, Text, Button } = ui, Svg = e.surface !== 'terminal' && 'Svg' in ui ? ui.Svg : null
    const Md = 'Markdown' in ui ? ui.Markdown : null
    await read($, tick)
    const t = all(await read($, team)), now = Date.now(), rep = await read($, reports), opened = await read($, open)
    const shown = NAMES.filter(n => t[n]!.busy > 0 || t[n]!.end)
    return (
      <Box flexDirection="column" gap={1}>
        {Svg ? <Svg source={scene(t, now)} alt="Le bureau de l'équipe" /> : <Text dimColor>(le bureau en image s'affiche sur le web et l'app de bureau)</Text>}
        {shown.length === 0 && <Text dimColor>Tout le monde est en pause. Ils filent à leur bureau dès que je les lance.</Text>}
        {shown.map(n => {
          const m = t[n]!
          return (
            <Box key={n} flexDirection="column">
              <Text><Text color={CAP[n]} bold>■ {LABEL[n] ?? n}</Text><Text dimColor>  {m.busy > 0 ? (m.seat !== undefined ? '… en réunion depuis ' : '… au travail depuis ') + dur(now - m.start) : (m.status === 'completed' ? '✓ fini' : '✗ ' + (m.status === 'failed' ? 'échec' : 'arrêté')) + ' en ' + dur((m.end ?? now) - m.start)}</Text></Text>
              {m.busy > 0 && m.desc ? <Text wrap="truncate-end">{m.desc}</Text> : null}
              {m.busy > 0 && m.acts.map(x => <Text dimColor size="footnote" wrap="truncate-end">› {x}</Text>)}
              {m.busy === 0 && rep[n] ? <Button key={'cr-' + n} label={opened === n ? 'Fermer le compte rendu' : 'Voir le compte rendu'} plain dimColor onPress={() => update($, open, o => (o === n ? '' : n))} /> : null}
              {m.busy === 0 && opened === n && rep[n] ? (Md ? <Md text={rep[n]!} /> : <Text>{rep[n]}</Text>) : null}
            </Box>
          )
        })}
      </Box>
    )
  })
}
