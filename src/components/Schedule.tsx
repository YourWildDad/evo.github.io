import type { CalcResult } from '../types'

interface Props {
  result: CalcResult
}

function fmtDate(d: Date): string {
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

function fmtWeekday(d: Date): string {
  const names = ['日', '一', '二', '三', '四', '五', '六']
  return `周${names[d.getDay()]}`
}

const PLATE_COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316']

export default function Schedule({ result }: Props) {
  const { stats, permits, plateChanges, uncoveredWorkdaysList } = result

  return (
    <section className="schedule-section">
      {/* 统计卡片 */}
      <div className="stats-grid">
        <div className="stat-card accent">
          <div className="stat-value">{stats.coveredWorkdays}</div>
          <div className="stat-label">已覆盖工作日</div>
        </div>
        <div className="stat-card">
          <div className="stat-value warn">{stats.uncoveredWorkdays}</div>
          <div className="stat-label">未覆盖工作日</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{(stats.coverageRate * 100).toFixed(1)}%</div>
          <div className="stat-label">工作日覆盖率</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {stats.totalPermitsUsed}
            <span className="stat-sub">/{stats.totalPermitsAvailable}</span>
          </div>
          <div className="stat-label">进京证使用次数</div>
        </div>
      </div>

      {/* 办证时间线 */}
      <h2 className="section-title">办证日程</h2>
      <div className="timeline">
        {permits.map((p, i) => {
          // 在换牌之前插入换牌事件
          const plateChange = plateChanges.find(
            (pc) =>
              i > 0 &&
              permits[i - 1].plateIndex !== p.plateIndex &&
              pc.newPlateIndex === p.plateIndex,
          )

          return (
            <div key={i}>
              {plateChange && (
                <div className="timeline-item plate-change-item">
                  <div
                    className="timeline-marker"
                    style={{ background: PLATE_COLORS[plateChange.newPlateIndex] || '#f97316' }}
                  />
                  <div className="timeline-content">
                    <div className="timeline-title">
                      换牌 → 第 {plateChange.newPlateIndex + 1} 副牌照
                    </div>
                    <div className="timeline-desc">
                      {fmtDate(plateChange.changeDate)}（{fmtWeekday(plateChange.changeDate)}
                      ）出京换牌
                    </div>
                    <div className="timeline-desc">
                      临牌期间：{fmtDate(plateChange.tempPlateStart)} -{' '}
                      {fmtDate(plateChange.tempPlateEnd)}
                    </div>
                  </div>
                </div>
              )}
              <div className="timeline-item">
                <div
                  className="timeline-marker small"
                  style={{ background: PLATE_COLORS[p.plateIndex] || '#3b82f6' }}
                />
                <div className="timeline-content">
                  <div className="timeline-title">
                    第 {p.permitNumber} 次（牌 {p.plateIndex + 1}）
                  </div>
                  <div className="timeline-desc">
                    {fmtDate(p.startDate)} - {fmtDate(p.endDate)}（{fmtWeekday(p.startDate)}
                    起）
                    <span className="tag">覆盖 {p.workdaysCovered} 个工作日</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* 未覆盖工作日 */}
      {uncoveredWorkdaysList.length > 0 && (
        <div className="uncovered-section">
          <h2 className="section-title">
            未覆盖的工作日（{uncoveredWorkdaysList.length} 天）
          </h2>
          <div className="date-chips">
            {uncoveredWorkdaysList.map((d, i) => (
              <span key={i} className="date-chip">
                {fmtDate(d)} {fmtWeekday(d)}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
