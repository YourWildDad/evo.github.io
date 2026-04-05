import type { YearHolidayData, HolidayMap } from './types'

// 硬编码数据作为 API 不可用时的备用
// 数据来源：timor.tech API（基于国务院放假安排）
const fallbackData: Record<number, YearHolidayData> = {
  2025: {
    holidays: [
      { date: '2025-01-01', name: '元旦' },
      { date: '2025-01-28', name: '除夕' },
      { date: '2025-01-29', name: '初一' },
      { date: '2025-01-30', name: '初二' },
      { date: '2025-01-31', name: '初三' },
      { date: '2025-02-01', name: '初四' },
      { date: '2025-02-02', name: '初五' },
      { date: '2025-02-03', name: '初六' },
      { date: '2025-02-04', name: '初七' },
      { date: '2025-04-04', name: '清明节' },
      { date: '2025-04-05', name: '清明节' },
      { date: '2025-04-06', name: '清明节' },
      { date: '2025-05-01', name: '劳动节' },
      { date: '2025-05-02', name: '劳动节' },
      { date: '2025-05-03', name: '劳动节' },
      { date: '2025-05-04', name: '劳动节' },
      { date: '2025-05-05', name: '劳动节' },
      { date: '2025-05-31', name: '端午节' },
      { date: '2025-06-01', name: '端午节' },
      { date: '2025-06-02', name: '端午节' },
      { date: '2025-10-01', name: '国庆节' },
      { date: '2025-10-02', name: '国庆节' },
      { date: '2025-10-03', name: '国庆节' },
      { date: '2025-10-04', name: '国庆节' },
      { date: '2025-10-05', name: '国庆节' },
      { date: '2025-10-06', name: '中秋节' },
      { date: '2025-10-07', name: '国庆节' },
      { date: '2025-10-08', name: '国庆节' },
    ],
    makeupWorkdays: [
      { date: '2025-01-26', name: '春节前补班' },
      { date: '2025-02-08', name: '春节后补班' },
      { date: '2025-04-27', name: '劳动节前补班' },
      { date: '2025-09-28', name: '国庆节前补班' },
      { date: '2025-10-11', name: '国庆节后补班' },
    ],
  },
  2026: {
    holidays: [
      { date: '2026-01-01', name: '元旦' },
      { date: '2026-01-02', name: '元旦' },
      { date: '2026-01-03', name: '元旦' },
      { date: '2026-02-15', name: '春节' },
      { date: '2026-02-16', name: '除夕' },
      { date: '2026-02-17', name: '初一' },
      { date: '2026-02-18', name: '初二' },
      { date: '2026-02-19', name: '初三' },
      { date: '2026-02-20', name: '初四' },
      { date: '2026-02-21', name: '初五' },
      { date: '2026-02-22', name: '初六' },
      { date: '2026-02-23', name: '初七' },
      { date: '2026-04-04', name: '清明节' },
      { date: '2026-04-05', name: '清明节' },
      { date: '2026-04-06', name: '清明节' },
      { date: '2026-05-01', name: '劳动节' },
      { date: '2026-05-02', name: '劳动节' },
      { date: '2026-05-03', name: '劳动节' },
      { date: '2026-05-04', name: '劳动节' },
      { date: '2026-05-05', name: '劳动节' },
      { date: '2026-06-19', name: '端午节' },
      { date: '2026-06-20', name: '端午节' },
      { date: '2026-06-21', name: '端午节' },
      { date: '2026-09-25', name: '中秋节' },
      { date: '2026-09-26', name: '中秋节' },
      { date: '2026-09-27', name: '中秋节' },
      { date: '2026-10-01', name: '国庆节' },
      { date: '2026-10-02', name: '国庆节' },
      { date: '2026-10-03', name: '国庆节' },
      { date: '2026-10-04', name: '国庆节' },
      { date: '2026-10-05', name: '国庆节' },
      { date: '2026-10-06', name: '国庆节' },
      { date: '2026-10-07', name: '国庆节' },
    ],
    makeupWorkdays: [
      { date: '2026-01-04', name: '元旦后补班' },
      { date: '2026-02-14', name: '春节前补班' },
      { date: '2026-02-28', name: '春节后补班' },
      { date: '2026-05-09', name: '劳动节后补班' },
      { date: '2026-09-20', name: '中秋节前补班' },
      { date: '2026-10-10', name: '国庆节后补班' },
    ],
  },
}

// API 响应格式
interface ApiHolidayEntry {
  holiday: boolean
  name: string
  wage: number
  date: string
  rest?: number
  after?: boolean
  target?: string
}

interface ApiResponse {
  code: number
  holiday: Record<string, ApiHolidayEntry>
}

// 将 API 响应转换为内部格式
function parseApiResponse(data: ApiResponse, year: number): YearHolidayData {
  const holidays: YearHolidayData['holidays'] = []
  const makeupWorkdays: YearHolidayData['makeupWorkdays'] = []

  for (const entry of Object.values(data.holiday)) {
    if (entry.holiday) {
      holidays.push({ date: entry.date, name: entry.name })
    } else {
      makeupWorkdays.push({ date: entry.date, name: entry.name })
    }
  }

  // 按日期排序
  holidays.sort((a, b) => a.date.localeCompare(b.date))
  makeupWorkdays.sort((a, b) => a.date.localeCompare(b.date))

  return { holidays, makeupWorkdays }
}

// 从 timor.tech API 获取节假日数据
export async function fetchHolidayData(year: number): Promise<YearHolidayData> {
  try {
    const resp = await fetch(`https://timor.tech/api/holiday/year/${year}`, {
      signal: AbortSignal.timeout(5000),
    })
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`)
    const data: ApiResponse = await resp.json()
    if (data.code !== 0) throw new Error(`API error code: ${data.code}`)
    return parseApiResponse(data, year)
  } catch {
    // API 不可用，使用硬编码备用数据
    return fallbackData[year] ?? { holidays: [], makeupWorkdays: [] }
  }
}

// 同步获取备用数据
export function getFallbackData(year: number): YearHolidayData {
  return fallbackData[year] ?? { holidays: [], makeupWorkdays: [] }
}

export function buildHolidayMap(data: YearHolidayData): HolidayMap {
  const holidayDates = new Set<string>()
  const makeupDates = new Set<string>()
  const holidayNames = new Map<string, string>()

  for (const h of data.holidays) {
    holidayDates.add(h.date)
    holidayNames.set(h.date, h.name)
  }
  for (const m of data.makeupWorkdays) {
    makeupDates.add(m.date)
  }

  return { holidayDates, makeupDates, holidayNames }
}

export function getAvailableYears(): number[] {
  // 支持 2025 到当前年份+1
  const currentYear = new Date().getFullYear()
  const years: number[] = []
  for (let y = 2025; y <= currentYear + 1; y++) {
    years.push(y)
  }
  return years
}
