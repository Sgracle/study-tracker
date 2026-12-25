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
  { label: '0.7x 慢放', ms: 2100 },
  { label: '1x 标准', ms: 1350 },
  { label: '1.6x 速览', ms: 820 },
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
  const highlightMap = new Map(
    (frame.highlights ?? []).map((h) => [h.index, h.tone]),
  )
  const pointersByIndex = new Map<
    number,
    { label: string; color: string }[]
  >()
  for (const ptr of frame.pointers ?? []) {
    const list = pointersByIndex.get(ptr.index) ?? []
    list.push({ label: ptr.label, color: ptr.color ?? 'cyan' })
    pointersByIndex.set(ptr.index, list)
  }

  return (
    <div className="viz-array-wrap">
      <div className="viz-array-cells">
        {frame.values.map((val, idx) => {
          const inWindow =
            frame.window && idx >= frame.window[0] && idx <= frame.window[1]
          const tone = highlightMap.get(idx)
          const ptrs = pointersByIndex.get(idx) ?? []

          return (
            <div key={idx} className="viz-array-col">
              <div className="viz-ptr-slot">
                {ptrs.map((p, pIdx) => (
                  <span key={pIdx} className={`viz-ptr viz-ptr-${p.color}`}>
                    {p.label}
                  </span>
                ))}
              </div>
              <div
                className={`viz-cell ${inWindow ? 'viz-cell-window' : ''} ${
                  tone ? `viz-tone-${tone}` : ''
                }`}
              >
                {val}
              </div>
              <span className="viz-idx">{idx}</span>
            </div>
          )
        })}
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
  const stepX = 112
  const startX = 48
  const width = Math.max(340, startX * 2 + (count - 1) * stepX + 36)
  const height = 148
  const cy = 78

  const posById = new Map<string, { x: number; y: number }>()
  frame.nodes.forEach((node, idx) => {
    posById.set(node.id, { x: startX + idx * stepX, y: cy })
  })

  const ptrsByNode = new Map<string, { label: string; color: string }[]>()
  for (const ptr of frame.pointers ?? []) {
    const list = ptrsByNode.get(ptr.nodeId) ?? []
    list.push({ label: ptr.label, color: ptr.color ?? 'cyan' })
    ptrsByNode.set(ptr.nodeId, list)
  }

  return (
    <div className="viz-svg-scroll">
      <svg
        className="viz-svg"
        viewBox={`0 0 ${width} ${height}`}
        style={{ minWidth: `${Math.min(width, 540)}px` }}
        role="img"
        aria-label={frame.caption}
      >
        <defs>
          <marker
            id={`${markerPrefix}-arrow-normal`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c8bb2" />
          </marker>
          <marker
            id={`${markerPrefix}-arrow-active`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#86b3c7" />
          </marker>
          <marker
            id={`${markerPrefix}-arrow-reversed`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#89b098" />
          </marker>
          <marker
            id={`${markerPrefix}-arrow-cycle`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#cf8c84" />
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
            const startY = curveY > cy ? cy + 19 : cy - 19
            d = `M ${from.x} ${startY} Q ${midX} ${curveY} ${to.x} ${startY}`
          } else {
            const x1 = from.x + 28
            const x2 = to.x - 30
            d = `M ${x1} ${cy} L ${x2} ${cy}`
          }

          return (
            <path
              key={idx}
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
          const ptrs = ptrsByNode.get(node.id) ?? []

          return (
            <g key={node.id} transform={`translate(${pos.x}, ${pos.y})`}>
              {ptrs.map((p, pIdx) => (
                <g
                  key={pIdx}
                  transform={`translate(0, ${-36 - pIdx * 18})`}
                >
                  <rect
                    x={-26}
                    y={-11}
                    width={52}
                    height={16}
                    rx={8}
                    className={`viz-svg-ptr viz-svg-ptr-${p.color}`}
                  />
                  <text
                    textAnchor="middle"
                    y={0.5}
                    className="viz-svg-ptr-text"
                  >
                    {p.label}
                  </text>
                </g>
              ))}

              <rect
                x={-26}
                y={-18}
                width={52}
                height={36}
                rx={10}
                className={`viz-svg-node ${
                  node.tone ? `viz-svg-tone-${node.tone}` : ''
                }`}
              />
              <text
                textAnchor="middle"
                y={5}
                className="viz-svg-node-text"
              >
                {node.label}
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
  const width = 400
  const height = 215
  const nodeById = new Map(frame.nodes.map((n) => [n.id, n]))

  const toX = (pct: number) => (pct / 100) * (width - 48) + 24
  const toY = (pct: number) => (pct / 100) * (height - 40) + 20

  return (
    <div className="viz-svg-scroll">
      <svg
        className="viz-svg viz-svg-tree"
        viewBox={`0 0 ${width} ${height}`}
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
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c8bb2" />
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
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#89b098" />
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
          const r = 17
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

        {frame.nodes.map((node) => {
          const cx = toX(node.x)
          const cy = toY(node.y)
          return (
            <g key={node.id} transform={`translate(${cx}, ${cy})`}>
              <circle
                r={17}
                className={`viz-svg-node ${
                  node.tone ? `viz-svg-tone-${node.tone}` : ''
                }`}
              />
              <text textAnchor="middle" y={4.5} className="viz-svg-node-text">
                {node.label}
              </text>
              {node.badge && (
                <text
                  textAnchor="middle"
                  y={-22}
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
                key={idx}
                className={`viz-stack-item ${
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

  useEffect(() => {
    if (!playing || totalFrames <= 1) return
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % totalFrames)
    }, SPEEDS[speedIdx].ms)
    return () => window.clearInterval(timer)
  }, [playing, speedIdx, totalFrames])

  if (!currentFrame) return null

  return (
    <div className={`viz-shell ${variant === 'pop' ? 'viz-shell-pop' : ''}`}>
      <div className="viz-header">
        <span className="viz-badge">GIF 原理动画</span>
        <span className="viz-example">{animation.example}</span>
      </div>

      <div className="viz-stage">
        <FrameCanvas frame={currentFrame} markerPrefix={markerPrefix} />
      </div>

      <p className="viz-caption">
        <strong>
          步骤 {safeIndex + 1}/{totalFrames}：
        </strong>
        {currentFrame.caption}
      </p>

      <div className="viz-controls">
        <div className="viz-control-btns">
          <button
            type="button"
            className="viz-btn"
            onClick={() => {
              setPlaying(false)
              setFrameIndex((prev) => (prev - 1 + totalFrames) % totalFrames)
            }}
          >
            ◀ 上一步
          </button>
          <button
            type="button"
            className="viz-btn viz-btn-primary"
            onClick={() => setPlaying((prev) => !prev)}
          >
            {playing ? '⏸ 暂停' : '▶ 自动循环'}
          </button>
          <button
            type="button"
            className="viz-btn"
            onClick={() => {
              setPlaying(false)
              setFrameIndex((prev) => (prev + 1) % totalFrames)
            }}
          >
            下一步 ▶
          </button>
        </div>

        <button
          type="button"
          className="viz-btn"
          onClick={() => setSpeedIdx((prev) => (prev + 1) % SPEEDS.length)}
        >
          {SPEEDS[speedIdx].label}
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
    </div>
  )
}
