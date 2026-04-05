import type { CalcConfig, CalcResult, DayInfo, DayStatus, PermitWindow, PlateChangeInfo, HolidayMap } from './types'

function formatDateStr(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365
}

function initializeDays(year: number, holidays: HolidayMap): DayInfo[] {
  const total = daysInYear(year)
  const days: DayInfo[] = []

  for (let i = 0; i < total; i++) {
    const date = new Date(year, 0, 1 + i)
    const dateStr = formatDateStr(date)
    const dayOfWeek = date.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6
    const isHoliday = holidays.holidayDates.has(dateStr)
    const isMakeupWorkday = holidays.makeupDates.has(dateStr)

    const isEffectiveWorkday = isMakeupWorkday || (!isWeekend && !isHoliday)

    let status: DayStatus
    if (isHoliday) {
      status = 'holiday'
    } else if (isEffectiveWorkday) {
      status = 'workday-uncovered'
    } else {
      status = 'weekend-free'
    }

    days.push({
      date,
      dayOfYear: i,
      isWeekend,
      isStatutoryHoliday: isHoliday,
      isMakeupWorkday,
      isEffectiveWorkday,
      holidayName: holidays.holidayNames.get(dateStr),
      status,
    })
  }

  return days
}

// 计算从 startIdx 开始的 7 天内有多少个工作日
function countWorkdaysInWindow(days: DayInfo[], startIdx: number): number {
  let count = 0
  const end = Math.min(startIdx + 7, days.length)
  for (let i = startIdx; i < end; i++) {
    if (days[i].isEffectiveWorkday) count++
  }
  return count
}

// 检查接下来 N 天内是否有长假期（连续 3+ 天非工作日）
function hasHolidayClusterAhead(days: DayInfo[], startIdx: number, lookAhead: number): boolean {
  let consecutive = 0
  const end = Math.min(startIdx + lookAhead, days.length)
  for (let i = startIdx; i < end; i++) {
    if (!days[i].isEffectiveWorkday) {
      consecutive++
      if (consecutive >= 3) return true
    } else {
      consecutive = 0
    }
  }
  return false
}

export function calculate(config: CalcConfig, holidays: HolidayMap): CalcResult {
  const { year, numPlateChanges, tempPlateDays, needPermitForTrip, acceptWeekdayChange } = config
  const totalDaysInYear = daysInYear(year)
  const days = initializeDays(year, holidays)

  const permits: PermitWindow[] = []
  const plateChanges: PlateChangeInfo[] = []
  const totalPlates = numPlateChanges + 1

  let dayIdx = 0
  let plateIdx = 0
  let permitsUsedForPlate = 0

  const getMaxPermits = (pIdx: number): number => {
    const isLast = pIdx === totalPlates - 1
    return needPermitForTrip && !isLast ? 11 : 12
  }

  while (dayIdx < totalDaysInYear) {
    const day = days[dayIdx]

    // 跳过非工作日和已覆盖的日子
    if (!day.isEffectiveWorkday || day.status !== 'workday-uncovered') {
      dayIdx++
      continue
    }

    const maxPermits = getMaxPermits(plateIdx)

    if (permitsUsedForPlate < maxPermits) {
      // 优化：检查接下来 7 天的工作日密度
      const workdaysInWindow = countWorkdaysInWindow(days, dayIdx)

      // 如果未来 7 天工作日很少（<=2天），且前方有假期集群，跳过以节省额度
      if (workdaysInWindow <= 2 && hasHolidayClusterAhead(days, dayIdx, 10)) {
        // 检查是否还有足够的额度覆盖后续工作日
        const remainingPermits = maxPermits - permitsUsedForPlate
        if (remainingPermits > 2) {
          // 有足够余量，跳过这几天低密度日
          dayIdx++
          continue
        }
      }

      // 使用一次进京证
      const permitEnd = Math.min(dayIdx + 6, totalDaysInYear - 1)
      let workdaysCovered = 0

      for (let j = dayIdx; j <= permitEnd; j++) {
        if (days[j].status === 'workday-uncovered') {
          days[j].status = 'workday-covered'
          days[j].permitIndex = permits.length
          days[j].plateIndex = plateIdx
          workdaysCovered++
        } else if (days[j].status === 'weekend-free') {
          days[j].status = 'weekend-covered'
          days[j].permitIndex = permits.length
          days[j].plateIndex = plateIdx
        }
      }

      permits.push({
        startDate: new Date(days[dayIdx].date),
        endDate: new Date(days[permitEnd].date),
        plateIndex: plateIdx,
        permitNumber: permitsUsedForPlate + 1,
        workdaysCovered,
      })

      permitsUsedForPlate++
      dayIdx = permitEnd + 1
    } else if (plateIdx < totalPlates - 1) {
      // 当前牌照额度用完，需要换牌
      let changeDay = dayIdx

      if (!acceptWeekdayChange) {
        // 找到下一个周六
        while (changeDay < totalDaysInYear && days[changeDay].date.getDay() !== 6) {
          changeDay++
        }
        if (changeDay >= totalDaysInYear) break
      }

      // 临牌期间
      const tempEnd = Math.min(changeDay + tempPlateDays - 1, totalDaysInYear - 1)

      for (let j = changeDay; j <= tempEnd; j++) {
        if (days[j].status === 'workday-uncovered' || days[j].status === 'weekend-free') {
          days[j].status = 'temp-plate'
        }
        days[j].plateIndex = plateIdx + 1
      }

      plateChanges.push({
        changeDate: new Date(days[changeDay].date),
        tempPlateStart: new Date(days[changeDay].date),
        tempPlateEnd: new Date(days[tempEnd].date),
        newPlateIndex: plateIdx + 1,
      })

      plateIdx++
      permitsUsedForPlate = 0
      dayIdx = tempEnd + 1
    } else {
      // 没有额度也没有换牌机会了
      dayIdx++
    }
  }

  // 统计
  const totalWorkdays = days.filter((d) => d.isEffectiveWorkday).length
  const coveredWorkdays = days.filter(
    (d) => d.isEffectiveWorkday && (d.status === 'workday-covered' || d.status === 'temp-plate'),
  ).length
  const uncoveredWorkdays = totalWorkdays - coveredWorkdays
  const uncoveredWorkdaysList = days
    .filter((d) => d.isEffectiveWorkday && d.status === 'workday-uncovered')
    .map((d) => d.date)

  return {
    days,
    permits,
    plateChanges,
    stats: {
      totalDays: totalDaysInYear,
      totalWorkdays,
      coveredWorkdays,
      uncoveredWorkdays,
      coverageRate: totalWorkdays > 0 ? coveredWorkdays / totalWorkdays : 0,
      totalPermitsUsed: permits.length,
      totalPermitsAvailable: 12 * totalPlates,
      tempPlateDaysTotal: days.filter((d) => d.status === 'temp-plate').length,
      holidayDays: days.filter((d) => d.isStatutoryHoliday).length,
    },
    uncoveredWorkdaysList,
  }
}
