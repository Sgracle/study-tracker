import type { ProblemStatement, StatementRecord } from './types'

export type { ProblemExample, ProblemStatement, StatementRecord } from './types'

const PART1_IDS = new Set([
  '206', '146', '25', '21', '141', '142', '160', '92', '143', '23',
  '203', '707', '24', '19', '3', '215', '15', '88', '1', '53',
  '54', '56', '76', '27', '977', '209', '59', '912', '33', '704',
  '34', '69', '162', '4', '102', '103', '236', '124', '199', '94',
  '144', '105', '98', '543', '112', '226', '101', '104', '111', '222',
  '110', '5', '121', '300', '1143', '72', '70', '322', '198', '122',
  '416', '62', '343', '20', '415', '232', '155',
])

let part1Promise: Promise<StatementRecord> | null = null
let part2Promise: Promise<StatementRecord> | null = null

function loadPart1(): Promise<StatementRecord> {
  if (!part1Promise) {
    part1Promise = import('./part1').then((m) => m.STATEMENTS_PART1)
  }
  return part1Promise
}

function loadPart2(): Promise<StatementRecord> {
  if (!part2Promise) {
    part2Promise = import('./part2').then((m) => m.STATEMENTS_PART2)
  }
  return part2Promise
}

export async function loadProblemStatement(
  lcNumber: string,
): Promise<ProblemStatement | null> {
  const record = PART1_IDS.has(lcNumber)
    ? await loadPart1()
    : await loadPart2()
  return record[lcNumber] ?? null
}
