export type Glyph = 'cube' | 'bolt' | 'cylinder' | 'bucket' | 'flow' | 'query' | 'crawler' | 'spark' | 'wave' | 'bell' | 'queue' | 'network' | 'chart' | 'trail' | 'brain' | 'hana'
export type Service = {
  id: string
  name: string
  glyph: Glyph
  /** Optional: path to an official AWS Architecture Icon (SVG/PNG) you are licensed to use. Drawn instead of the generic glyph. */
  iconUrl?: string
}
export type Group = { id: string; title: string; colors: [string, string]; services: Service[] }

export const GROUPS: Group[] = [
  {
    id: 'compute',
    title: 'COMPUTE & CONTAINERS',
    colors: ['#ff9a3d', '#38d9ff'],
    services: [
      { id: 'ecs', name: 'Amazon ECS', glyph: 'cube' },
      { id: 'ecr', name: 'Amazon ECR', glyph: 'cube' },
      { id: 'fargate', name: 'AWS Fargate', glyph: 'cube' },
      { id: 'lambda', name: 'AWS Lambda', glyph: 'bolt' },
      { id: 'docker', name: 'Docker', glyph: 'cube' },
    ],
  },
  {
    id: 'storage',
    title: 'STORAGE & DATABASES',
    colors: ['#4f8cff', '#38d9ff'],
    services: [
      { id: 's3', name: 'Amazon S3', glyph: 'bucket' },
      { id: 'rds', name: 'Amazon RDS', glyph: 'cylinder' },
      { id: 'dynamodb', name: 'Amazon DynamoDB', glyph: 'cylinder' },
      { id: 'hana', name: 'SAP HANA', glyph: 'hana' },
    ],
  },
  {
    id: 'data',
    title: 'DATA ENGINEERING',
    colors: ['#38d9ff', '#a78bfa'],
    services: [
      { id: 'glue-etl', name: 'AWS Glue Visual ETL', glyph: 'flow' },
      { id: 'athena', name: 'Amazon Athena', glyph: 'query' },
      { id: 'glue-crawlers', name: 'AWS Glue Crawlers', glyph: 'crawler' },
      { id: 'pyspark', name: 'PySpark', glyph: 'spark' },
    ],
  },
  {
    id: 'workflow',
    title: 'WORKFLOW & MESSAGING',
    colors: ['#a78bfa', '#ff9a3d'],
    services: [
      { id: 'stepfn', name: 'AWS Step Functions', glyph: 'flow' },
      { id: 'eventbridge', name: 'Amazon EventBridge', glyph: 'wave' },
      { id: 'sns', name: 'Amazon SNS', glyph: 'bell' },
      { id: 'sqs', name: 'Amazon SQS', glyph: 'queue' },
    ],
  },
  {
    id: 'netai',
    title: 'NETWORKING, MONITORING & AI',
    colors: ['#38d9ff', '#4f8cff'],
    services: [
      { id: 'vpc', name: 'Amazon VPC', glyph: 'network' },
      { id: 'cloudwatch', name: 'Amazon CloudWatch', glyph: 'chart' },
      { id: 'cloudtrail', name: 'Amazon CloudTrail', glyph: 'trail' },
      { id: 'bedrock', name: 'Amazon Bedrock', glyph: 'brain' },
    ],
  },
]

export type Flat = Service & { g: number; k: number; i: number }
export const ALL: Flat[] = GROUPS.flatMap((g, gi) => g.services.map((s, k) => ({ ...s, g: gi, k, i: 0 }))).map((s, i) => ({ ...s, i }))
export const N_SERVICES = ALL.length

/** Cinematic timeline (seconds), ≈ 14 s total. Front-loaded: the cloud ignites at once and the first group lands at 1.7 s;
 *  groups then follow every 1.3 s, leaving ~1.3 s before the ecosystem gathers. Skippable at any moment. */
export const T = {
  cloudIn: 0.35,
  actStart: 0.3,
  actEnd: 1.5,
  groupStart: [1.7, 3.0, 4.3, 5.6, 6.9],
  stagger: 0.22,
  gather0: 8.6,
  gather1: 9.6,
  dissolve0: 9.7,
  morph0: 10.1,
  morph1: 12.3,
  detail0: 10.8,
  detail1: 12.4,
  hand0: 12.9,
  hand1: 13.8,
  end: 14.2,
  continueAt: 10.6,
}

/** Shared mutable timeline (written by the driver each frame, read by scene objects & controls). */
export const tl = { t: 0, frozen: false }

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
export const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const smoother = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * t * (t * (t * 6 - 15) + 10)
}
export const mulberry = (seed: number) => () => {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const FOV = 40
/** The hero is built as real React components on a 1512 × 801 composition (the approved design). */
export const HERO_W = 1512
export const HERO_H = 801
export const HERO_ASPECT = HERO_W / HERO_H
/** Where the extracted portrait (587 × 667 px cut-out) sits inside that composition. */
export const PORTRAIT = { x: 642, y: 81, w: 587, h: 667 }
/** Desktop layout breakpoint (matches Tailwind `lg`). Below it the hero stacks. */
export const STACK_BELOW = 1180
export const STACK_TOP = 84
export const stackedPortraitWidth = (vw: number) => Math.min(vw * 0.82, 400)

/** Maps the 1512 × 801 composition onto the screen (CSS px, page scrolled to top).
 *  Desktop: the composition fills the width. Stacked: positioned so the portrait lands where the HTML portrait is.
 *  Shared by the HTML hero and the WebGL particle layer so they line up. */
export function heroRect(vw: number, _vh: number) {
  if (vw >= STACK_BELOW) {
    // the hero section is at least one viewport tall and the stage sits at its bottom edge
    const h = vw / HERO_ASPECT
    return { left: 0, top: Math.max(0, _vh - h), w: vw, h }
  }
  const pw = stackedPortraitWidth(vw)
  const w = pw / (PORTRAIT.w / HERO_W)
  const h = w / HERO_ASPECT
  return { left: (vw - pw) / 2 - (PORTRAIT.x / HERO_W) * w, top: STACK_TOP - (PORTRAIT.y / HERO_H) * h, w, h }
}

/** Where the person sits inside the image, in image-normalised coordinates (0–1). Only used to place the
 *  separate particle silhouette — the image itself is never read, sampled or redrawn. */
export const SILHOUETTE_CENTER = { x: 0.605, y: 0.5 }

export type Layout = ReturnType<typeof makeLayout>
export function makeLayout(vw: number, vh: number) {
  const aspect = vw / vh
  const portrait = aspect < 0.9
  const tanH = Math.tan((FOV * Math.PI) / 360)
  let visH: number
  let visW: number
  let s = 1
  if (portrait) {
    visW = 17.5
    visH = visW / aspect
  } else {
    visH = 18
    visW = visH * aspect
    s = Math.min(1, visW / 28.5)
    visH = 18 / s
    visW = visH * aspect
  }
  const Z = visH / 2 / tanH
  const panelW = 3.4 * (portrait ? 0.98 : s)
  const panelH = 1.7 * (portrait ? 0.98 : s)
  const unit = visH / vh // world units per CSS px at z = 0

  // group anchors & per-service group slots
  const slots: { x: number; y: number }[] = []
  const titles: { x: number; y: number }[] = []
  const cloud = portrait ? { x: 0, y: 0.5 } : { x: 0, y: 1.6 * s }
  if (portrait) {
    const sizes = [5, 4, 4, 4, 4]
    const heights = sizes.map((n) => Math.ceil(n / 2) * 2.0 + 1.3)
    const total = heights.reduce((a, b) => a + b, 0) + 0.9 * 4
    let y = total / 2
    sizes.forEach((n, gi) => {
      titles[gi] = { x: 0, y: y - 0.45 }
      const rows = Math.ceil(n / 2)
      for (let k = 0; k < n; k++) {
        const row = Math.floor(k / 2)
        const alone = n % 2 === 1 && k === n - 1
        slots.push({ x: alone ? 0 : (k % 2 === 0 ? -1 : 1) * (panelW * 0.54), y: y - 1.3 - row * 2.0 - 0.5 })
      }
      y -= heights[gi] + 0.9
      void rows
    })
  } else {
    const anchors = [
      { x: -9.4, y: 4.4 },
      { x: 9.4, y: 4.4 },
      { x: -9.4, y: -3.9 },
      { x: 9.4, y: -3.9 },
      { x: 0, y: -6.6 },
    ]
    const sizes = [5, 4, 4, 4, 4]
    sizes.forEach((n, gi) => {
      const a = anchors[gi]
      const rows = Math.ceil(n / 2)
      titles[gi] = { x: a.x * s, y: (a.y + rows * 1.0 + 0.55) * s }
      for (let k = 0; k < n; k++) {
        const row = Math.floor(k / 2)
        const alone = n % 2 === 1 && k === n - 1
        slots.push({ x: (a.x + (alone ? 0 : k % 2 === 0 ? -1.95 : 1.95)) * s, y: (a.y + rows * 1.0 - 1.0 - row * 2.0) * s })
      }
    })
  }

  // gathered ring (S8): two elliptical rings around the cloud
  const ring: { x: number; y: number }[] = []
  const rx1 = portrait ? 3.5 : visW * 0.2
  const ry1 = portrait ? 7.4 : visH * 0.2
  const rx2 = portrait ? 6.4 : visW * 0.35
  const ry2 = portrait ? 12.5 : visH * 0.34
  for (let i = 0; i < N_SERVICES; i++) {
    const outer = i % 2 === 1
    const a = (i / N_SERVICES) * Math.PI * 2 + 0.3
    ring.push({ x: cloud.x + Math.cos(a) * (outer ? rx2 : rx1), y: cloud.y + Math.sin(a) * (outer ? ry2 : ry1) })
  }
  const ringScale = portrait ? 0.62 : 0.66

  // hero-image rect (world units) — the particle silhouette is placed over the person's position in it
  const pr = heroRect(vw, vh)
  const pcx = (pr.left + pr.w / 2 - vw / 2) * unit
  const pcy = -(pr.top + pr.h / 2 - vh / 2) * unit
  const pw = pr.w * unit
  const ph = pr.h * unit
  return { aspect, portrait, visW, visH, Z, s, unit, panelW, panelH, slots, titles, cloud, ring, ringScale, pcx, pcy, pw, ph }
}

export const stageCaption = (t: number): string => {
  if (t < T.actStart) return 'AWS cloud · initializing'
  if (t < T.groupStart[0] - 0.2) return 'AWS cloud · awakening'
  for (let i = T.groupStart.length - 1; i >= 0; i--) if (t >= T.groupStart[i] - 0.1 && t < T.gather0) return GROUPS[i].title
  if (t < T.dissolve0) return 'Services connect into one ecosystem'
  if (t < T.detail0) return 'Ecosystem → particles'
  if (t < T.morph1) return 'Particles → identity'
  return 'Aravindhreddy Kunduru · Data Engineer'
}
