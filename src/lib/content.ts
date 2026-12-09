'use server'

//==============================================================================================
//  1) DESCRIPTION
//    content — read/write the tcnt_content table (guest-guide text as key/value rows,
//    grouped by section). `caller` is threaded to the shared table_ functions for logging.
//
//    fetchContent passes skipCache: false — the public guest page reads this and slightly
//    stale text is an acceptable trade for the cache hit. The admin editor passes
//    skipCache: true via fetchContentLive.
//
//    Returns:
//      fetchContent / fetchContentLive — Content[] ordered by cnt_section, cnt_sort, cnt_key
//      writeContent / updateContent / deleteContent — boolean ok flag
//==============================================================================================

import { table_fetch } from 'rs7-shared/table_fetch'
import { table_write } from 'rs7-shared/table_write'
import { table_update } from 'rs7-shared/table_update'
import { table_delete } from 'rs7-shared/table_delete'
import { Content } from '@/src/lib/structures'

const TABLE = 'tcnt_content'
const ORDER_BY = 'cnt_section, cnt_sort, cnt_key'

export async function fetchContent(caller: string): Promise<Content[]> {
  const result = await table_fetch({ caller, table: TABLE, orderBy: ORDER_BY })
  const rows = result.data.map(mapContent)
  return rows
}

export async function fetchContentLive(caller: string): Promise<Content[]> {
  const result = await table_fetch({
    caller,
    table: TABLE,
    orderBy: ORDER_BY,
    skipCache: true
  })
  const rows = result.data.map(mapContent)
  return rows
}

export async function writeContent(
  caller: string,
  content: Omit<Content, 'cntid'>
): Promise<boolean> {
  const result = await table_write({
    caller,
    table: TABLE,
    columnValuePairs: columnValuePairs(content)
  })
  return result.ok
}

export async function updateContent(
  caller: string,
  cntid: number,
  content: Omit<Content, 'cntid'>
): Promise<boolean> {
  const result = await table_update({
    caller,
    table: TABLE,
    columnValuePairs: columnValuePairs(content),
    whereColumnValuePairs: [{ column: 'cnt_cntid', value: cntid }]
  })
  return result.ok
}

export async function deleteContent(caller: string, cntid: number): Promise<boolean> {
  const result = await table_delete({
    caller,
    table: TABLE,
    whereColumnValuePairs: [{ column: 'cnt_cntid', value: cntid }]
  })
  return result.ok
}

//----------------------------------------------------------------------------------
//  columnValuePairs — Content (minus id) → the write/update column list
//----------------------------------------------------------------------------------
function columnValuePairs(content: Omit<Content, 'cntid'>) {
  const pairs = [
    { column: 'cnt_section', value: content.section },
    { column: 'cnt_key', value: content.key },
    { column: 'cnt_label', value: content.label },
    { column: 'cnt_value', value: content.value },
    { column: 'cnt_sort', value: content.sort }
  ]
  return pairs
}

//----------------------------------------------------------------------------------
//  mapContent — DB row (cnt_* columns) → Content
//----------------------------------------------------------------------------------
function mapContent(row: Record<string, unknown>): Content {
  const content: Content = {
    cntid: Number(row.cnt_cntid),
    section: String(row.cnt_section),
    key: String(row.cnt_key),
    label: String(row.cnt_label),
    value: String(row.cnt_value),
    sort: Number(row.cnt_sort)
  }
  return content
}
