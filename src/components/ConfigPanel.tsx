import type { CalcConfig } from '../types'
import { getAvailableYears } from '../holidays'

interface Props {
  config: CalcConfig
  onChange: (config: CalcConfig) => void
}

export default function ConfigPanel({ config, onChange }: Props) {
  const years = getAvailableYears()

  const update = (partial: Partial<CalcConfig>) => {
    onChange({ ...config, ...partial })
  }

  return (
    <section className="config-panel">
      <div className="config-grid">
        <div className="config-item">
          <label className="config-label">年份</label>
          <select
            className="config-select"
            value={config.year}
            onChange={(e) => update({ year: +e.target.value })}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}年
              </option>
            ))}
          </select>
        </div>

        <div className="config-item">
          <label className="config-label">换牌次数</label>
          <div className="radio-group">
            {[0, 1, 2, 3].map((n) => (
              <label
                key={n}
                className={`radio-btn ${config.numPlateChanges === n ? 'active' : ''}`}
              >
                <input
                  type="radio"
                  name="plateChanges"
                  checked={config.numPlateChanges === n}
                  onChange={() => update({ numPlateChanges: n })}
                />
                {n}次
              </label>
            ))}
          </div>
        </div>

        <div className="config-item">
          <label className="config-label">
            临牌使用天数：<strong>{config.tempPlateDays}</strong> 天
          </label>
          <input
            type="range"
            className="config-slider"
            min={1}
            max={30}
            value={config.tempPlateDays}
            onChange={(e) => update({ tempPlateDays: +e.target.value })}
          />
          <div className="slider-labels">
            <span>1天</span>
            <span>30天</span>
          </div>
        </div>

        <div className="config-item">
          <label className="toggle-label">
            <span className="toggle-wrapper">
              <input
                type="checkbox"
                checked={config.needPermitForTrip}
                onChange={(e) => update({ needPermitForTrip: e.target.checked })}
              />
              <span className="toggle-track" />
            </span>
            出京换牌需要进京证
          </label>
          <label className="toggle-label">
            <span className="toggle-wrapper">
              <input
                type="checkbox"
                checked={config.acceptWeekdayChange}
                onChange={(e) => update({ acceptWeekdayChange: e.target.checked })}
              />
              <span className="toggle-track" />
            </span>
            接受工作日出京换牌
          </label>
        </div>
      </div>
    </section>
  )
}
