import { useEffect, useState } from 'react'
import type {
  DsBasicCategory,
  DsBasicOperation,
  DsCategoryId,
} from '../data/dsBasics'
import { AlgoVisualizer } from './AlgoVisualizer'

interface DsBasicsPanelProps {
  onJumpToProblem: (lcNumber: string) => void
}

interface DsBasicsModule {
  categories: DsBasicCategory[]
  operations: DsBasicOperation[]
}

export function DsBasicsPanel({ onJumpToProblem }: DsBasicsPanelProps) {
  const [data, setData] = useState<DsBasicsModule | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [selectedCat, setSelectedCat] = useState<DsCategoryId | 'all'>('all')
  const [openOpIds, setOpenOpIds] = useState<Record<string, boolean>>({})

  useEffect(() => {
    let active = true
    import('../data/dsBasics')
      .then((mod) => {
        if (!active) return
        setData({
          categories: mod.DS_BASIC_CATEGORIES,
          operations: mod.DS_BASIC_OPERATIONS,
        })
        const firstId = mod.DS_BASIC_OPERATIONS[0]?.id
        if (firstId) {
          setOpenOpIds((prev) =>
            Object.keys(prev).length === 0 ? { [firstId]: true } : prev,
          )
        }
      })
      .catch(() => {
        if (active) setLoadFailed(true)
      })

    return () => {
      active = false
    }
  }, [])

  if (loadFailed) {
    return (
      <div className="ds-basics-panel">
        <p className="muted">数据结构基础模块加载失败，请检查网络后重试。</p>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="ds-basics-panel">
        <p className="muted">正在加载数据结构原子演示...</p>
      </div>
    )
  }

  const categoryLabelMap = new Map(
    data.categories.map((cat) => [cat.id, cat.label]),
  )
  const activeCategory =
    selectedCat === 'all'
      ? null
      : data.categories.find((cat) => cat.id === selectedCat) ?? null

  const visibleOps =
    selectedCat === 'all'
      ? data.operations
      : data.operations.filter((op) => op.category === selectedCat)

  function handleSelectCategory(catId: DsCategoryId | 'all') {
    setSelectedCat(catId)
    if (catId !== 'all' && data) {
      const firstInCat = data.operations.find((op) => op.category === catId)
      if (firstInCat) {
        setOpenOpIds((prev) => ({ ...prev, [firstInCat.id]: true }))
      }
    }
  }

  function toggleOp(id: string) {
    setOpenOpIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="ds-basics-panel view-enter">
      <div className="ds-basics-intro">
        <div className="ds-basics-intro-head">
          <span className="ds-basics-kicker">数据结构原子操作</span>
          <span className="ds-basics-count">{visibleOps.length} 组动图</span>
        </div>
        <p className="ds-basics-summary">
          {activeCategory
            ? activeCategory.summary
            : '点击动图逐帧推进，每一步同步对照执行语句与指针状态变化，夯实高频题底层操作。'}
        </p>
      </div>

      <div
        className="chapter-pills ds-cat-pills"
        role="tablist"
        aria-label="数据结构分类"
      >
        <button
          type="button"
          className={`pill ${selectedCat === 'all' ? 'pill-active' : ''}`}
          onClick={() => handleSelectCategory('all')}
        >
          全部 {data.operations.length}
        </button>
        {data.categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`pill ${selectedCat === cat.id ? 'pill-active' : ''}`}
            onClick={() => handleSelectCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <ul className="ds-op-list">
        {visibleOps.map((op) => {
          const isOpen = Boolean(openOpIds[op.id])
          const catLabel = categoryLabelMap.get(op.category) ?? ''
          return (
            <li
              key={op.id}
              className={`ds-op-card ${isOpen ? 'ds-op-card-open' : ''}`}
            >
              <button
                type="button"
                className="ds-op-trigger"
                aria-expanded={isOpen}
                onClick={() => toggleOp(op.id)}
              >
                <div className="ds-op-meta">
                  {selectedCat === 'all' && (
                    <span className="ds-op-cat-tag">{catLabel}</span>
                  )}
                  <span className="ds-op-title">{op.title}</span>
                </div>
                <div className="ds-op-right">
                  <span className="ds-op-complex">{op.complexity}</span>
                  <span className="problem-expand-cue" aria-hidden="true">
                    {isOpen ? '▴' : '▾'}
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="ds-op-body">
                  <p className="ds-op-takeaway">
                    {op.takeaway}
                    <span className="ds-op-complex-mobile">（{op.complexity}）</span>
                  </p>
                  <AlgoVisualizer key={op.id} animation={op.animation} />
                  {op.relatedLc.length > 0 && (
                    <div className="ds-related-row">
                      <span className="ds-related-label">实战关联</span>
                      <div className="ds-related-chips">
                        {op.relatedLc.map((lc) => (
                          <button
                            key={lc}
                            type="button"
                            className="ds-lc-chip"
                            onClick={() => onJumpToProblem(lc)}
                          >
                            LC {lc} →
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
