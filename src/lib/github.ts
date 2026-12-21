import {
  previewDays,
  type ContributionDay,
} from '../data/githubPreview'

export type ActivityData = {
  days: ContributionDay[]
  monthTicks: Array<{ weekIndex: number; label: string }>
  total: number
  activeDays: number
  longestStreak: number
  currentStreak: number
  peakDay: ContributionDay
  isLive: boolean
}

type ApiContribution = {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

type ApiResponse = {
  total?: Record<string, number>
  contributions?: ApiContribution[]
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const CACHE_KEY = 'gh-contrib-frontenddevmichael-v1'
const CACHE_TTL_MS = 1000 * 60 * 60 // 1 hour

function computeStats(days: ContributionDay[], isLive: boolean, apiTotal?: number): ActivityData {
  const computedTotal = days.reduce((sum, day) => sum + day.count, 0)
  const total = typeof apiTotal === 'number' && apiTotal > 0 ? apiTotal : computedTotal
  const activeDays = days.filter((day) => day.count > 0).length

  let longest = 0
  let running = 0
  let peakDay = days[0]!

  for (const day of days) {
    if (day.count > 0) {
      running += 1
      if (running > longest) longest = running
    } else {
      running = 0
    }
    if (day.count > peakDay.count) peakDay = day
  }

  let current = 0
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i]!.count > 0) current += 1
    else if (i < days.length - 1) break
  }

  const totalWeeks = Math.ceil(days.length / 7)
  const monthTicks: Array<{ weekIndex: number; label: string }> = []
  let lastMonth = ''

  for (let w = 0; w < totalWeeks; w += 1) {
    const first = days[w * 7]
    if (!first) continue
    if (first.month !== lastMonth) {
      const next = days[(w + 1) * 7]
      if (w === 0 && next && next.month !== first.month) {
        lastMonth = first.month
        continue
      }
      monthTicks.push({ weekIndex: w, label: first.month })
      lastMonth = first.month
    }
  }

  return {
    days,
    monthTicks,
    total,
    activeDays,
    longestStreak: longest,
    currentStreak: current,
    peakDay,
    isLive,
  }
}

export function getFallbackActivity(): ActivityData {
  return computeStats(previewDays, false)
}

function normalizeApiResponse(payload: ApiResponse): ActivityData | null {
  const raw = payload.contributions
  if (!Array.isArray(raw) || raw.length === 0) return null

  // Take the most recent 52 full weeks (364 days), aligned to Sunday -> Saturday
  const sliced = raw.slice(-371)
  const firstDate = new Date(`${sliced[0]!.date}T12:00:00`)
  const startOffset = firstDate.getDay() // days since Sunday
  const aligned = sliced.slice(startOffset)

  // Trim trailing days so we have an exact multiple of 7 (max 52 weeks)
  const usableCount = Math.min(364, Math.floor(aligned.length / 7) * 7)
  const trimmed = aligned.slice(aligned.length - usableCount)
  if (trimmed.length < 70) return null

  const days: ContributionDay[] = trimmed.map((item, idx) => {
    const d = new Date(`${item.date}T12:00:00`)
    const monthName = MONTHS[d.getMonth()]!
    const dayName = DAYS[d.getDay()]!
    const level: 0 | 1 | 2 | 3 | 4 =
      item.level >= 4 ? 4 : item.level <= 0 ? 0 : (item.level as 1 | 2 | 3)

    return {
      date: item.date,
      label: `${dayName}, ${monthName} ${d.getDate()}`,
      month: monthName,
      weekIndex: Math.floor(idx / 7),
      dayIndex: idx % 7,
      count: item.count,
      level,
    }
  })

  const apiTotal = payload.total?.lastYear
  return computeStats(days, true, apiTotal)
}

export async function fetchGithubActivity(
  username = 'frontenddevmichael',
): Promise<ActivityData> {
  if (typeof window === 'undefined') return getFallbackActivity()

  try {
    const cached = window.sessionStorage.getItem(CACHE_KEY)
    if (cached) {
      const parsed = JSON.parse(cached) as { ts: number; data: ApiResponse }
      if (Date.now() - parsed.ts < CACHE_TTL_MS) {
        const normalized = normalizeApiResponse(parsed.data)
        if (normalized) return normalized
      }
    }
  } catch {
    // ignore storage errors
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 5000)

  try {
    const res = await fetch(
      `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
      { signal: controller.signal },
    )
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const payload = (await res.json()) as ApiResponse
    const normalized = normalizeApiResponse(payload)
    if (!normalized) throw new Error('Invalid contribution payload')

    try {
      window.sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: payload }))
    } catch {
      // ignore storage quota errors
    }

    return normalized
  } catch {
    return getFallbackActivity()
  } finally {
    window.clearTimeout(timeout)
  }
}
