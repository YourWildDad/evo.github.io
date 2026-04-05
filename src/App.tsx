import { useState, useMemo, useEffect } from 'react'
import type { CalcConfig, YearHolidayData } from './types'
import { buildHolidayMap, fetchHolidayData, getFallbackData } from './holidays'
import { calculate } from './calculator'
import ConfigPanel from './components/ConfigPanel'
import Calendar from './components/Calendar'
import Schedule from './components/Schedule'

const defaultConfig: CalcConfig = {
  year: 2026,
  numPlateChanges: 3,
  tempPlateDays: 14,
  needPermitForTrip: false,
  acceptWeekdayChange: false,
}

export default function App() {
  const [config, setConfig] = useState<CalcConfig>(defaultConfig)
  const [holidayData, setHolidayData] = useState<YearHolidayData>(() =>
    getFallbackData(defaultConfig.year),
  )
  const [loading, setLoading] = useState(true)
  const [dataSource, setDataSource] = useState<'api' | 'fallback'>('fallback')

  // 年份变化时重新获取节假日数据
  useEffect(() => {
    let cancelled = false
    setLoading(true)

    fetchHolidayData(config.year).then((data) => {
      if (cancelled) return
      setHolidayData(data)
      // 如果有节假日数据就认为是 API 成功了（备用数据也有）
      // 简单判断：备用数据和 API 数据的假期数量是否一致
      const fb = getFallbackData(config.year)
      setDataSource(
        data.holidays.length !== fb.holidays.length || fb.holidays.length === 0
          ? 'api'
          : 'fallback',
      )
      setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [config.year])

  const result = useMemo(() => {
    const holidays = buildHolidayMap(holidayData)
    return calculate(config, holidays)
  }, [config, holidayData])

  return (
    <div className="app">
      <header className="header">
        <h1>进京证计算器</h1>
        <p>计算全年最优办证方案，最大化工作日覆盖</p>
      </header>

      <ConfigPanel config={config} onChange={setConfig} />

      {loading ? (
        <div className="loading">
          <div className="loading-spinner" />
          <span>正在获取 {config.year} 年节假日数据...</span>
        </div>
      ) : (
        <>
          <Schedule result={result} />
          <Calendar result={result} year={config.year} />
        </>
      )}

      <footer className="footer">
        <p>
          节假日数据来源：
          {dataSource === 'api' ? (
            <span className="source-tag api">timor.tech API</span>
          ) : (
            <span className="source-tag fallback">本地备用数据</span>
          )}
          <br />
          计算结果仅供参考，实际办证请以交管部门规定为准。
        </p>
      </footer>
    </div>
  )
}
