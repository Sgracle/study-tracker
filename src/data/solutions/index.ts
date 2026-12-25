import type { SolutionDetail, SolutionRecord } from './types'

export type { SolutionDetail, SolutionRecord }

type ChunkId =
  | 'linkedList'
  | 'arrayWindow'
  | 'binarySort'
  | 'tree'
  | 'dp'
  | 'stringStack'
  | 'backtrackGraph'
  | 'codetopExtra'

const CHUNK_PROBLEM_IDS: Record<ChunkId, string[]> = {
  linkedList: [
    '206', '146', '25', '21', '141', '142', '160', '92', '143', '23',
    '203', '707', '24', '19',
  ],
  arrayWindow: [
    '3', '215', '15', '88', '1', '53', '54', '56', '76',
    '27', '977', '209', '59',
  ],
  binarySort: ['912', '33', '704', '34', '69', '162', '4'],
  tree: [
    '102', '103', '236', '124', '199', '94', '144', '105', '98',
    '543', '112', '226', '101', '104', '111', '222', '110',
  ],
  dp: [
    '5', '121', '300', '1143', '72', '70', '322', '198', '122', '416',
    '62', '343',
  ],
  stringStack: [
    '20', '415', '232', '155', '151', '239', '42', '394', '242', '349',
    '202', '454', '18', '344', '541', '28', '459', '225', '1047', '150', '347',
  ],
  backtrackGraph: [
    '200', '46', '78', '22', '39', '93', '207', '77', '216', '17',
    '40', '131', '51', '455', '376', '55', '45', '739', '84', '695',
  ],
  codetopExtra: [
    '82', '165', '32', '148', '31', '43', '8', '2', '41', 'offer22',
    '129', '128', '470', '64', '152', '221', '234', '560', '179', '14',
    '48', '240', '662', '113', '139', '718', '227', '83', '283', '169',
  ],
}

const LC_TO_CHUNK: Record<string, ChunkId> = {}
for (const [chunkId, ids] of Object.entries(CHUNK_PROBLEM_IDS) as [ChunkId, string[]][]) {
  for (const id of ids) {
    LC_TO_CHUNK[id] = chunkId
  }
}

const chunkCache = new Map<ChunkId, Promise<SolutionRecord>>()

function loadChunk(chunkId: ChunkId): Promise<SolutionRecord> {
  const cached = chunkCache.get(chunkId)
  if (cached) return cached

  let loader: Promise<SolutionRecord>
  switch (chunkId) {
    case 'linkedList':
      loader = import('./linkedList').then((m) => m.LINKED_LIST_SOLUTIONS)
      break
    case 'arrayWindow':
      loader = import('./arrayWindow').then((m) => m.ARRAY_WINDOW_SOLUTIONS)
      break
    case 'binarySort':
      loader = import('./binarySort').then((m) => m.BINARY_SORT_SOLUTIONS)
      break
    case 'tree':
      loader = import('./tree').then((m) => m.TREE_SOLUTIONS)
      break
    case 'dp':
      loader = import('./dp').then((m) => m.DP_SOLUTIONS)
      break
    case 'stringStack':
      loader = import('./stringStack').then((m) => m.STRING_STACK_SOLUTIONS)
      break
    case 'backtrackGraph':
      loader = import('./backtrackGraph').then((m) => m.BACKTRACK_GRAPH_SOLUTIONS)
      break
    case 'codetopExtra':
      loader = import('./codetopExtra').then((m) => m.CODETOP_EXTRA_SOLUTIONS)
      break
  }

  chunkCache.set(chunkId, loader)
  return loader
}

export async function loadSolutionDetail(
  lcNumber: string,
): Promise<SolutionDetail | null> {
  const chunkId = LC_TO_CHUNK[lcNumber]
  if (!chunkId) return null
  const record = await loadChunk(chunkId)
  return record[lcNumber] ?? null
}

export async function loadAllSolutions(): Promise<SolutionRecord> {
  const chunks = await Promise.all(
    (Object.keys(CHUNK_PROBLEM_IDS) as ChunkId[]).map((id) => loadChunk(id)),
  )
  return Object.assign({}, ...chunks)
}
