export type DayStatus =
  | 'workday-covered'
  | 'workday-uncovered'
  | 'weekend-covered'
  | 'weekend-free'
  | 'holiday'
  | 'temp-plate'

export interface DayInfo {
  date: Date
  dayOfYear: number
  isWeekend: boolean
  isStatutoryHoliday: boolean
  isMakeupWorkday: boolean
  isEffectiveWorkday: boolean
  holidayName?: string
  status: DayStatus
  permitIndex?: number
  plateIndex?: number
}

export interface PermitWindow {
  startDate: Date
  endDate: Date
  plateIndex: number
  permitNumber: number
  workdaysCovered: number
}

export interface PlateChangeInfo {
  changeDate: Date
  tempPlateStart: Date
  tempPlateEnd: Date
  newPlateIndex: number
}

export interface CalcConfig {
  year: number
  numPlateChanges: number
  tempPlateDays: number
  needPermitForTrip: boolean
  acceptWeekdayChange: boolean
}

export interface CalcResult {
  days: DayInfo[]
  permits: PermitWindow[]
  plateChanges: PlateChangeInfo[]
  stats: {
    totalDays: number
    totalWorkdays: number
    coveredWorkdays: number
    uncoveredWorkdays: number
    coverageRate: number
    totalPermitsUsed: number
    totalPermitsAvailable: number
    tempPlateDaysTotal: number
    holidayDays: number
  }
  uncoveredWorkdaysList: Date[]
}

export interface HolidayEntry {
  date: string
  name: string
}

export interface YearHolidayData {
  holidays: HolidayEntry[]
  makeupWorkdays: HolidayEntry[]
}

export interface HolidayMap {
  holidayDates: Set<string>
  makeupDates: Set<string>
  holidayNames: Map<string, string>
}
