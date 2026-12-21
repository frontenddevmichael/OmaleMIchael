export type ContributionDay = {
  date: string
  label: string
  month: string
  weekIndex: number
  dayIndex: number
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

export type SampleRepo = {
  name: string
  description: string
  language: string
  updated: string
  spark: number[]
  href: string
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** Seeded PRNG so every reload shows the same realistic year of commits. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildYear(): ContributionDay[] {
  const rand = mulberry32(202612)
  const totalWeeks = 52
  const today = new Date(2026, 11, 21)
  const endSunday = new Date(today)
  endSunday.setDate(today.getDate() + (6 - today.getDay()))

  const start = new Date(endSunday)
  start.setDate(endSunday.getDate() - (totalWeeks * 7 - 1))

  // create a few memorable "shipping sprint" waves across the year
  const sprintCenters = [6, 15, 23, 33, 41, 48]

  const out: ContributionDay[] = []

  for (let w = 0; w < totalWeeks; w += 1) {
    const sprintBoost = sprintCenters.reduce((acc, c) => {
      const dist = Math.abs(w - c)
      return acc + Math.max(0, 1 - dist / 3.4)
    }, 0)

    const quietWeek = w === 10 || w === 28 || w === 37

    for (let d = 0; d < 7; d += 1) {
      const cur = new Date(start)
      cur.setDate(start.getDate() + w * 7 + d)

      const isWeekend = d === 0 || d === 6
      let pActive = isWeekend ? 0.42 : 0.72
      pActive += sprintBoost * 0.22
      if (quietWeek) pActive -= 0.35

      let count = 0
      if (rand() < pActive) {
        const base = rand()
        const intensity = 1 + sprintBoost * 1.9 + (isWeekend ? -0.35 : 0.25)
        if (base > 0.9) count = Math.round((8 + rand() * 8) * intensity)
        else if (base > 0.65) count = Math.round((4 + rand() * 5) * intensity)
        else if (base > 0.3) count = Math.round((2 + rand() * 3) * intensity)
        else count = 1
      }

      if (count < 0) count = 0
      if (count > 22) count = 22

      const level: 0 | 1 | 2 | 3 | 4 =
        count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 10 ? 3 : 4

      const yyyy = cur.getFullYear()
      const mm = String(cur.getMonth() + 1).padStart(2, '0')
      const dd = String(cur.getDate()).padStart(2, '0')
      const monthName = MONTHS[cur.getMonth()]!
      const dayName = DAYS[cur.getDay()]!

      out.push({
        date: `${yyyy}-${mm}-${dd}`,
        label: `${dayName}, ${monthName} ${cur.getDate()}`,
        month: monthName,
        weekIndex: w,
        dayIndex: d,
        count,
        level,
      })
    }
  }

  return out
}

export const previewDays = buildYear()

export const previewWeeks: ContributionDay[][] = Array.from({ length: 52 }, (_, w) =>
  previewDays.filter((day) => day.weekIndex === w),
)

export const previewMonthTicks = (() => {
  const ticks: Array<{ weekIndex: number; label: string }> = []
  let last = ''
  for (let w = 0; w < previewWeeks.length; w += 1) {
    const first = previewWeeks[w]?.[0]
    if (first && first.month !== last) {
      // skip cramped label on week 0 if week 1 immediately changes month
      if (w === 0 && previewWeeks[1]?.[0]?.month !== first.month) {
        last = first.month
        continue
      }
      ticks.push({ weekIndex: w, label: first.month })
      last = first.month
    }
  }
  return ticks
})()

export const previewStats = (() => {
  const total = previewDays.reduce((sum, day) => sum + day.count, 0)
  const activeDays = previewDays.filter((day) => day.count > 0).length
  let longest = 0
  let running = 0
  let peakDay = previewDays[0]!

  for (const day of previewDays) {
    if (day.count > 0) {
      running += 1
      if (running > longest) longest = running
    } else {
      running = 0
    }
    if (day.count > peakDay.count) peakDay = day
  }

  let current = 0
  for (let i = previewDays.length - 1; i >= 0; i -= 1) {
    if (previewDays[i]!.count > 0) current += 1
    else break
  }

  return {
    total,
    activeDays,
    longestStreak: longest,
    currentStreak: current,
    peakDay,
    publicRepos: 24,
  }
})()

export const previewRepos: SampleRepo[] = [
  {
    name: 'docket',
    description: 'AI test-case generator turning screenshots and specs into a traceable matrix.',
    language: 'TypeScript',
    updated: '2d ago',
    spark: [2, 5, 3, 8, 6, 12, 9, 14, 7, 11],
    href: 'https://github.com/frontenddevmichael',
  },
  {
    name: 'sketchroom',
    description: 'Collaborative whiteboard and wireframe room built for fast UI sketching.',
    language: 'React',
    updated: '5d ago',
    spark: [1, 2, 6, 4, 3, 7, 5, 8, 4, 6],
    href: 'https://github.com/frontenddevmichael',
  },
  {
    name: 'correr',
    description: 'Expo + Convex coaching app with server-side AI workflows (beta).',
    language: 'React Native',
    updated: '1w ago',
    spark: [3, 1, 4, 6, 9, 5, 4, 7, 6, 5],
    href: 'https://github.com/frontenddevmichael',
  },
]
