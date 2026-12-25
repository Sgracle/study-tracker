import { useEffect, useId, useState } from 'react'
import type {
  AnimFrame,
  ArrayAnimFrame,
  GraphAnimFrame,
  GridAnimFrame,
  LinkedListAnimFrame,
  ProblemAnimation,
  StackAnimFrame,
  TreeAnimFrame,
} from '../data/animations'

interface AlgoVisualizerProps {
  animation: ProblemAnimation
  variant?: 'default' | 'pop'
}

const SPEEDS = [
  { label: '0.7x', ms: 2200 },
  { label: '1x', ms: 1450 },
  { label: '1.6x', ms: 880 },
] as const

function renderAuxPills(aux?: string[]) {
  if (!aux || aux.length === 0) return null
  return (
    <div className="viz-aux-row">
      {aux.map((item, idx) => (
        <span key={idx} className="viz-aux-pill">
          {item}
        </span>
      ))}
    </div>
  )
}

function ArrayStage({ frame }: { frame: ArrayAnimFrame }) {
  const count = Math.max(1, frame.values.length)
  const highlightMap = new Map(
    (frame.highlights ?? []).map((h) => [h.index, h.tone]),
  )

  // Stack duplicate pointers sharing the same index vertically
  const slotByPtrIdx: number[] = []
  const seenCount = new Map<number, number>()
  const ptrs = frame.pointers ?? []
  for (const ptr of ptrs) {
    const k = seenCount.get(ptr.index) ?? 0
    slotByPtrIdx.push(k)
    seenCount.set(ptr.index, k + 1)
  }
  const maxStackDepth = Math.max(0, ...seenCount.values())

  const hasWindow =
    frame.window &&
    frame.window[0] >= 0 &&
    frame.window[1] >= frame.window[0] &&
    frame.window[1] < count

  const windowLeftPct = hasWindow ? (frame.window![0] / count) * 100 : 0
  const windowWidthPct = hasWindow
    ? ((frame.window![1] - frame.window![0] + 1) / count) * 100
    : 0

  return (
    <div className="viz-array-wrap">
      <div className="viz-array-stage">
        {maxStackDepth > 0 && (
          <div
            className="viz-ptr-rail"
            style={{ height: `${maxStackDepth * 22 + 4}px` }}
          >
            {ptrs.map((ptr, idx) => {
              const clamped = Math.max(0, Math.min(count - 1, ptr.index))
              const leftPct = ((clamped + 0.5) / count) * 100
              const bottomPx = slotByPtrIdx[idx] * 21
              return (
                <span
                  key={`${ptr.label}-${idx}`}
                  className={`viz-ptr viz-ptr-float viz-ptr-${ptr.color ?? 'cyan'}`}
                  style={{
                    left: `${leftPct}%`,
                    bottom: `${bottomPx}px`,
                  }}
                >
                  {ptr.label}
                </span>
              )
            })}
          </div>
        )}

        <div
          className="viz-array-track"
          style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
        >
          {hasWindow && (
            <div
              className="viz-window-glide"
              style={{
                left: `calc(${windowLeftPct}% - 2px)`,
                width: `calc(${windowWidthPct}% + 4px)`,
              }}
              aria-hidden="true"
            />
          )}

          {frame.values.map((val, idx) => {
            const tone = highlightMap.get(idx)
            return (
              <div key={idx} className="viz-array-col">
                <div className={`viz-cell ${tone ? `viz-tone-${tone}` : ''}`}>
                  {val}
                </div>
                <span className="viz-idx">{idx}</span>
              </div>
            )
          })}
        </div>
      </div>
      {renderAuxPills(frame.aux)}
    </div>
  )
}

function LinkedListStage({
  frame,
  markerPrefix,
}: {
  frame: LinkedListAnimFrame
  markerPrefix: string
}) {
  const count = Math.max(1, frame.nodes.length)
  // Compact responsive viewBox fitted tightly to actual pointers & arcs
  const nodeW = 46
  const nodeH = 30
  const stepX = count <= 4 ? 86 : count === 5 ? 76 : 68
  const padX = 36
  const width = padX * 2 + (count - 1) * stepX

  const indexById = new Map<string, number>()
  frame.nodes.forEach((node, idx) => indexById.set(node.id, idx))

  const ptrCountByNode = new Map<string, number>()
  for (const ptr of frame.pointers ?? []) {
    if (indexById.has(ptr.nodeId)) {
      ptrCountByNode.set(ptr.nodeId, (ptrCountByNode.get(ptr.nodeId) ?? 0) + 1)
    }
  }
  const maxPtrDepth = Math.max(0, ...ptrCountByNode.values())

  let hasTopArc = false
  let hasBottomArc = false
  for (const edge of frame.edges) {
    const fIdx = indexById.get(edge.from)
    const tIdx = indexById.get(edge.to)
    if (fIdx === undefined || tIdx === undefined) continue
    const tone = edge.tone ?? 'normal'
    if (tIdx < fIdx || tone === 'cycle') {
      hasBottomArc = true
    } else if (Math.abs(tIdx - fIdx) > 1) {
      hasTopArc = true
    }
  }

  const ptrTopSpace = maxPtrDepth > 0 ? 44 + (maxPtrDepth - 1) * 19 : 20
  const cy = Math.max(ptrTopSpace, hasTopArc ? 40 : 20)
  const height = cy + (hasBottomArc ? 42 : 20)

  const posById = new Map<string, { x: number; y: number }>()
  frame.nodes.forEach((node, idx) => {
    posById.set(node.id, { x: padX + idx * stepX, y: cy })
  })

  // Group pointers per node to stack cleanly while keeping pointer label as stable key for smooth glide
  const stackSlot = new Map<string, number>()
  const renderedPointers = (frame.pointers ?? [])
    .map((ptr) => {
      const pos = posById.get(ptr.nodeId)
      if (!pos) return null
      const slot = stackSlot.get(ptr.nodeId) ?? 0
      stackSlot.set(ptr.nodeId, slot + 1)
      return {
        label: ptr.label,
        color: ptr.color ?? 'cyan',
        x: pos.x,
        y: pos.y - 31 - slot * 19,
      }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)

  return (
    <div className="viz-svg-wrap">
      <svg
        className="viz-svg viz-svg-ll"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={frame.caption}
      >
        <defs>
          <marker
            id={`${markerPrefix}-arrow-normal`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#6f809b" />
          </marker>
          <marker
            id={`${markerPrefix}-arrow-active`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#86b3c7" />
          </marker>
          <marker
            id={`${markerPrefix}-arrow-reversed`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#89b098" />
          </marker>
          <marker
            id={`${markerPrefix}-arrow-cycle`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#cf8c84" />
          </marker>
        </defs>

        {frame.edges.map((edge, idx) => {
          const from = posById.get(edge.from)
          const to = posById.get(edge.to)
          if (!from || !to) return null

          const tone = edge.tone ?? 'normal'
          const marker = `url(#${markerPrefix}-arrow-${tone})`
          const dx = to.x - from.x
          const isBackward = dx < 0
          const isLongJump = Math.abs(dx) > stepX + 4

          let d: string
          if (isBackward || isLongJump || tone === 'cycle') {
            const curveY = tone === 'cycle' || isBackward ? cy + 44 : cy - 38
            const midX = (from.x + to.x) / 2
            const anchorY = curveY > cy ? cy + nodeH / 2 + 1 : cy - nodeH / 2 - 1
            d = `M ${from.x} ${anchorY} Q ${midX} ${curveY} ${to.x} ${anchorY}`
          } else {
            const x1 = from.x + nodeW / 2 + 1
            const x2 = to.x - nodeW / 2 - 3
            d = `M ${x1} ${cy} L ${x2} ${cy}`
          }

          return (
            <path
              key={`${edge.from}-${edge.to}-${idx}`}
              d={d}
              fill="none"
              className={`viz-edge viz-edge-${tone}`}
              markerEnd={marker}
            />
          )
        })}

        {frame.nodes.map((node) => {
          const pos = posById.get(node.id)
          if (!pos) return null
          const isActive = node.tone === 'active'
          return (
            <g
              key={node.id}
              className="viz-svg-glide"
              style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}
            >
              {isActive && (
                <rect
                  x={-nodeW / 2 - 4}
                  y={-nodeH / 2 - 4}
                  width={nodeW + 8}
                  height={nodeH + 8}
                  rx={12}
                  className="viz-svg-pulse-ring"
                />
              )}
              <rect
                x={-nodeW / 2}
                y={-nodeH / 2}
                width={nodeW}
                height={nodeH}
                rx={9}
                className={`viz-svg-node ${
                  node.tone ? `viz-svg-tone-${node.tone}` : ''
                }`}
              />
              <text textAnchor="middle" y={4.5} className="viz-svg-node-text">
                {node.label}
              </text>
            </g>
          )
        })}

        {/* Gliding pointer badges keyed by pointer label for silky motion between nodes */}
        {renderedPointers.map((p) => {
          const pillW = Math.max(38, p.label.length * 7.5 + 14)
          return (
            <g
              key={p.label}
              className="viz-svg-glide"
              style={{ transform: `translate(${p.x}px, ${p.y}px)` }}
            >
              <rect
                x={-pillW / 2}
                y={-9}
                width={pillW}
                height={16}
                rx={8}
                className={`viz-svg-ptr viz-svg-ptr-${p.color}`}
              />
              <text textAnchor="middle" y={2.5} className="viz-svg-ptr-text">
                {p.label}
              </text>
            </g>
          )
        })}
      </svg>
      {renderAuxPills(frame.aux)}
    </div>
  )
}

function TreeOrGraphStage({
  frame,
  markerPrefix,
}: {
  frame: TreeAnimFrame | GraphAnimFrame
  markerPrefix: string
}) {
  const width = 360
  const height = 200
  const nodeById = new Map(frame.nodes.map((n) => [n.id, n]))

  const toX = (pct: number) => (pct / 100) * (width - 44) + 22
  const toY = (pct: number) => (pct / 100) * (height - 38) + 19

  const primaryActive = frame.nodes.find((n) => n.tone === 'active')

  return (
    <div className="viz-svg-wrap">
      <svg
        className="viz-svg viz-svg-tree"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={frame.caption}
      >
        <defs>
          <marker
            id={`${markerPrefix}-dir-normal`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto"
          >
            <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#6f809b" />
          </marker>
          <marker
            id={`${markerPrefix}-dir-active`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto"
          >
            <path d="M 0 1.5 L 9.5 5 L 0 8.5 z" fill="#89b098" />
          </marker>
        </defs>

        {frame.edges.map((edge, idx) => {
          const from = nodeById.get(edge.from)
          const to = nodeById.get(edge.to)
          if (!from || !to) return null
          const x1 = toX(from.x)
          const y1 = toY(from.y)
          const x2 = toX(to.x)
          const y2 = toY(to.y)

          const dx = x2 - x1
          const dy = y2 - y1
          const dist = Math.hypot(dx, dy) || 1
          const r = 16
          const sx = x1 + (dx / dist) * r
          const sy = y1 + (dy / dist) * r
          const ex = x2 - (dx / dist) * (r + 3)
          const ey = y2 - (dy / dist) * (r + 3)

          const directed =
            frame.kind === 'graph' && 'directed' in edge && Boolean(edge.directed)
          const tone = edge.tone ?? 'normal'

          return (
            <line
              key={idx}
              x1={sx}
              y1={sy}
              x2={ex}
              y2={ey}
              className={`viz-edge viz-edge-${tone}`}
              markerEnd={
                directed ? `url(#${markerPrefix}-dir-${tone})` : undefined
              }
            />
          )
        })}

        {/* Smoothly gliding focus orb moving between active tree/graph nodes */}
        {primaryActive && (
          <g
            key="active-orb"
            className="viz-svg-glide"
            style={{
              transform: `translate(${toX(primaryActive.x)}px, ${toY(primaryActive.y)}px)`,
            }}
          >
            <circle r={22} className="viz-svg-pulse-ring" />
          </g>
        )}

        {frame.nodes.map((node) => {
          const cx = toX(node.x)
          const cy = toY(node.y)
          return (
            <g
              key={node.id}
              className="viz-svg-glide"
              style={{ transform: `translate(${cx}px, ${cy}px)` }}
            >
              <circle
                r={16}
                className={`viz-svg-node ${
                  node.tone ? `viz-svg-tone-${node.tone}` : ''
                }`}
              />
              <text textAnchor="middle" y={4} className="viz-svg-node-text">
                {node.label}
              </text>
              {node.badge && (
                <text
                  textAnchor="middle"
                  y={-20}
                  className="viz-svg-badge-text"
                >
                  {node.badge}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {renderAuxPills(frame.aux)}
    </div>
  )
}

function GridStage({ frame }: { frame: GridAnimFrame }) {
  const toneMap = new Map(
    (frame.highlights ?? []).map((h) => [`${h.r}:${h.c}`, h.tone]),
  )

  return (
    <div className="viz-grid-wrap">
      <div className="viz-grid-scroll">
        <table className="viz-grid-table">
          {frame.colLabels && frame.colLabels.length > 0 && (
            <thead>
              <tr>
                {frame.rowLabels && <th className="viz-grid-head" />}
                {frame.colLabels.map((col, idx) => (
                  <th key={idx} className="viz-grid-head">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {frame.cells.map((row, rIdx) => (
              <tr key={rIdx}>
                {frame.rowLabels && (
                  <th className="viz-grid-head">{frame.rowLabels[rIdx] ?? ''}</th>
                )}
                {row.map((cell, cIdx) => {
                  const tone = toneMap.get(`${rIdx}:${cIdx}`)
                  return (
                    <td
                      key={cIdx}
                      className={`viz-grid-cell ${
                        tone ? `viz-grid-tone-${tone}` : ''
                      }`}
                    >
                      {cell}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {renderAuxPills(frame.aux)}
    </div>
  )
}

function StackStage({ frame }: { frame: StackAnimFrame }) {
  return (
    <div className="viz-stack-wrap">
      {frame.input && (
        <div className="viz-stream-row">
          <span className="viz-stream-label">输入</span>
          <div className="viz-stream-items">
            {frame.input.items.map((item, idx) => (
              <span
                key={idx}
                className={`viz-stream-chip ${
                  frame.input?.activeIndex === idx ? 'viz-tone-active' : ''
                }`}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="viz-stack-container">
        <span className="viz-stream-label">{frame.stackLabel}</span>
        <div className="viz-stack-box">
          {frame.stackItems.length === 0 ? (
            <span className="viz-stack-empty">（空）</span>
          ) : (
            frame.stackItems.map((item, idx) => (
              <span
                key={`${item.label}-${idx}`}
                className={`viz-stack-item viz-pop-in ${
                  item.tone ? `viz-tone-${item.tone}` : ''
                }`}
              >
                {item.label}
              </span>
            ))
          )}
        </div>
      </div>

      {renderAuxPills(frame.aux)}
    </div>
  )
}

function FrameCanvas({
  frame,
  markerPrefix,
}: {
  frame: AnimFrame
  markerPrefix: string
}) {
  switch (frame.kind) {
    case 'array':
      return <ArrayStage frame={frame} />
    case 'linkedList':
      return <LinkedListStage frame={frame} markerPrefix={markerPrefix} />
    case 'tree':
    case 'graph':
      return <TreeOrGraphStage frame={frame} markerPrefix={markerPrefix} />
    case 'grid':
      return <GridStage frame={frame} />
    case 'stack':
      return <StackStage frame={frame} />
  }
}

export function AlgoVisualizer({
  animation,
  variant = 'default',
}: AlgoVisualizerProps) {
  const markerPrefix = useId().replace(/:/g, '')
  const [frameIndex, setFrameIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [speedIdx, setSpeedIdx] = useState(1)

  const totalFrames = animation.frames.length
  const safeIndex = totalFrames > 0 ? frameIndex % totalFrames : 0
  const currentFrame = animation.frames[safeIndex]
  const durationMs = SPEEDS[speedIdx].ms

  useEffect(() => {
    if (!playing || totalFrames <= 1) return
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % totalFrames)
    }, durationMs)
    return () => window.clearInterval(timer)
  }, [durationMs, playing, totalFrames])

  if (!currentFrame) return null

  return (
    <div className={`viz-shell ${variant === 'pop' ? 'viz-shell-pop' : ''}`}>
      {animation.example && (
        <div className="viz-header">
          <span className="viz-example">{animation.example}</span>
        </div>
      )}

      <div className="viz-stage-card">
        <div className="viz-stage">
          <FrameCanvas frame={currentFrame} markerPrefix={markerPrefix} />
        </div>

        {/* Continuous smooth progress ribbon synced to each frame's dwell duration */}
        <div className="viz-timer-track" aria-hidden="true">
          <div
            key={`${safeIndex}-${speedIdx}-${playing}`}
            className={`viz-timer-fill ${playing ? 'viz-timer-running' : ''}`}
            style={{ animationDuration: `${durationMs}ms` }}
          />
        </div>
      </div>

      <p key={safeIndex} className="viz-caption viz-caption-fade">
        <span className="viz-step-pill">
          {safeIndex + 1}/{totalFrames}
        </span>
        {currentFrame.caption}
      </p>

      {/* Ultra-clean single-row minimalist control strip */}
      <div className="viz-bar">
        <div className="viz-bar-group">
          <button
            type="button"
            className="viz-icon-btn"
            aria-label="上一步"
            onClick={() => {
              setPlaying(false)
              setFrameIndex((prev) => (prev - 1 + totalFrames) % totalFrames)
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="viz-icon-btn viz-icon-play"
            aria-label={playing ? '暂停' : '播放'}
            onClick={() => setPlaying((prev) => !prev)}
          >
            {playing ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            className="viz-icon-btn"
            aria-label="下一步"
            onClick={() => {
              setPlaying(false)
              setFrameIndex((prev) => (prev + 1) % totalFrames)
            }}
          >
            ›
          </button>
        </div>

        <div className="viz-dots" role="tablist" aria-label="动画帧跳转">
          {animation.frames.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`跳至第 ${idx + 1} 帧`}
              className={`viz-dot ${idx === safeIndex ? 'viz-dot-active' : ''}`}
              onClick={() => {
                setPlaying(false)
                setFrameIndex(idx)
              }}
            />
          ))}
        </div>

        <button
          type="button"
          className="viz-speed-pill"
          onClick={() => setSpeedIdx((prev) => (prev + 1) % SPEEDS.length)}
        >
          {SPEEDS[speedIdx].label}
        </button>
      </div>
    </div>
  )
}
