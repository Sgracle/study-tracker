export interface ParsedCodeLine {
  index: number
  raw: string
  indent: string
  code: string
  comment: string
  isCloze: boolean
}

const CORE_CODE_PATTERNS = [
  /\bdp\[/,
  /\.next\s*=/,
  /\.prev\s*=/,
  /\.left\s*=/,
  /\.right\s*=/,
  /Math\.(max|min)\(/,
  /\.(push|pop|offer|poll|put|remove|add|addFirst|addLast|removeFirst|removeLast)\(/,
  /\b(while|for)\s*\(/,
  /\bif\s*\(/,
  /\breturn\s+[^;]+;/,
  /\bmid\b/,
  /\b(left|right|low|high|slow|fast|prev|curr|head|tail|start|end|res|ans|maxLen|minLen)\s*[+\-*/]?=/,
  /\bswap\(/,
]

const SKIP_PATTERNS = [
  /^\s*$/,
  /^\s*\/\//,
  /^\s*[{});]+\s*$/,
  /^\s*else\s*\{\s*$/,
  /^\s*(public|private|protected)?\s*(static\s+)?(class|interface)\s+/,
  /^\s*(public|private|protected)\s+[\w<>[\],\s]+\([^)]*\)\s*\{\s*$/,
  /^\s*import\s+/,
  /^\s*break;\s*$/,
  /^\s*continue;\s*$/,
]

function splitCodeAndComment(raw: string): {
  indent: string
  code: string
  comment: string
} {
  const indentMatch = raw.match(/^(\s*)/)
  const indent = indentMatch ? indentMatch[1] : ''
  const trimmed = raw.slice(indent.length)

  if (trimmed.startsWith('//')) {
    return { indent, code: '', comment: trimmed }
  }

  let inSingle = false
  let inDouble = false
  for (let i = 0; i < trimmed.length - 1; i += 1) {
    const ch = trimmed[i]
    const prev = i > 0 ? trimmed[i - 1] : ''
    if (ch === "'" && !inDouble && prev !== '\\') {
      inSingle = !inSingle
    } else if (ch === '"' && !inSingle && prev !== '\\') {
      inDouble = !inDouble
    } else if (!inSingle && !inDouble && ch === '/' && trimmed[i + 1] === '/') {
      return {
        indent,
        code: trimmed.slice(0, i).trimEnd(),
        comment: trimmed.slice(i),
      }
    }
  }

  return { indent, code: trimmed, comment: '' }
}

function scoreClozeLine(code: string): number {
  if (!code || SKIP_PATTERNS.some((re) => re.test(code))) return 0
  let score = 0
  for (const pattern of CORE_CODE_PATTERNS) {
    if (pattern.test(code)) {
      score += 2
    }
  }
  // Slightly deprioritize trivial null/zero guard returns compared to core transitions
  if (/^if\s*\(\s*(n\s*[<=>]=\s*[01]|head\s*==\s*null|root\s*==\s*null)/.test(code)) {
    score = Math.max(1, score - 1)
  }
  if (/^return\s+(0|null|false|true|res|ans);$/.test(code)) {
    score = 1
  }
  return score
}

export function parseCodeForCloze(javaCode: string): ParsedCodeLine[] {
  const rawLines = javaCode.split('\n')
  const parsed = rawLines.map((raw, index) => {
    const { indent, code, comment } = splitCodeAndComment(raw)
    return {
      index,
      raw,
      indent,
      code,
      comment,
      score: scoreClozeLine(code),
    }
  })

  const executableCount = parsed.filter((l) => l.code && !SKIP_PATTERNS.some((re) => re.test(l.code))).length
  const targetCount = Math.min(10, Math.max(3, Math.round(executableCount * 0.42)))

  const rankedIndices = parsed
    .filter((l) => l.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, targetCount)
    .map((l) => l.index)

  const selected = new Set(rankedIndices)

  return parsed.map(({ index, raw, indent, code, comment }) => ({
    index,
    raw,
    indent,
    code,
    comment,
    isCloze: selected.has(index),
  }))
}
