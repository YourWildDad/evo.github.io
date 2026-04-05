import type { CalcResult, DayInfo } from '../types'

interface Props {
  result: CalcResult
  year: number
}

const MONTH_NAMES = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月',
]
const DAY_HEADERS = ['一', '二', '三', '四', '五', '六', '日']

function getTooltip(day: DayInfo): string {
  const dateStr = `${day.date.getMonth() + 1}/${day.date.getDate()}`
  const parts = [dateStr]

  if (day.holidayName) parts.push(day.holidayName)
  if (day.isMakeupWorkday) parts.push('调休上班')

  switch (day.status) {
    case 'workday-covered':
      parts.push('已覆盖')
      break
    case 'workday-uncovered':
      parts.push('未覆盖')
      break
    case 'temp-plate':
      parts.push('临牌')
      break
    case 'holiday':
      parts.push('假期')
      break
    case 'weekend-covered':
      parts.push('周末(有证)')
      break
    case 'weekend-free':
      parts.push('周末')
      break
  }

  return parts.join(' - ')
}

// 预计算每月第一天在 days 数组中的偏移量
function getMonthOffsets(year: number): number[] {
  const offsets: number[] = []
  let offset = 0
  for (let m = 0; m < 12; m++) {
    offsets.push(offset)
    offset += new Date(year, m + 1, 0).getDate()
  }
  return offsets
}

function MonthCalendar({ month, year, days, offsets }: {
  month: number
  year: number
  days: DayInfo[]
  offsets: number[]
}) {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7 // 0=周一

  const cells: (DayInfo | null)[] = []

  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null)
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dayIdx = offsets[month] + d - 1
    cells.push(days[dayIdx])
  }

  return (
    <div className="month">
      <div className="month-title">{MONTH_NAMES[month]}</div>
      <div className="month-grid">
        {DAY_HEADERS.map((h) => (
          <div key={h} className="day-header">
            {h}
          </div>
        ))}
        {cells.map((day, i) =>
          day ? (
            <div key={i} className={`day-cell ${day.status}`} title={getTooltip(day)}>
              {day.date.getDate()}
            </div>
          ) : (
            <div key={i} className="day-cell empty" />
          ),
        )}
      </div>
    </div>
  )
}

export default function Calendar({ result, year }: Props) {
  const offsets = getMonthOffsets(year)

  return (
    <section className="calendar-section">
      <h2 className="section-title">全年日历</h2>
      <div className="calendar-legend">
        <span className="legend-item">
          <span className="dot workday-covered" /> 已覆盖工作日
        </span>
        <span className="legend-item">
          <span className="dot workday-uncovered" /> 未覆盖工作日
        </span>
        <span className="legend-item">
          <span className="dot temp-plate" /> 临牌期间
        </span>
        <span className="legend-item">
          <span className="dot holiday" /> 法定假日
        </span>
        <span className="legend-item">
          <span className="dot weekend-free" /> 周末
        </span>
      </div>
      <div className="calendar-grid">
        {Array.from({ length: 12 }, (_, m) => (
          <MonthCalendar
            key={m}
            month={m}
            year={year}
            days={result.days}
            offsets={offsets}
          />
        ))}
      </div>
    </section>
  )
}
