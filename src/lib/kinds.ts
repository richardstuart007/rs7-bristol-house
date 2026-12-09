'use server'

//==============================================================================================
//  1) DESCRIPTION
//    kinds — read/write the tknd_kind lookup (item kinds: Appliance, Furniture, …).
//
//    Every function takes a `caller` string that is threaded to the shared table_
//    functions for logging (CONSUMING_PROJECTS.md "caller convention"). Reads pass
//    skipCache: true — this is admin/maintenance data that must be live.
//
//    Returns:
//      fetchKinds  — Kind[] ordered by knd_sort then knd_name (empty on any error)
//      writeKind / updateKind / deleteKind — boolean ok flag from the TableResult
//==============================================================================================

import { table_fetch } from 'rs7-shared/table_fetch'
import { table_write } from 'rs7-shared/table_write'
import { table_update } from 'rs7-shared/table_update'
import { table_delete } from 'rs7-shared/table_delete'
import { Kind } from '@/src/lib/structures'

const TABLE = 'tknd_kind'

export async function fetchKinds(caller: string): Promise<Kind[]> {
  const result = await table_fetch({
    caller,
    table: TABLE,
    orderBy: 'knd_sort, knd_name',
    skipCache: true
  })

  //
  //  table_fetch never throws — a failure returns { ok:false, data:[] }, so an
  //  empty list is the safe fallback and callers just render nothing.
  //
  const kinds = result.data.map(mapKind)
  return kinds
}

export async function writeKind(caller: string, kind: Omit<Kind, 'kndid'>): Promise<boolean> {
  const result = await table_write({
    caller,
    table: TABLE,
    columnValuePairs: [
      { column: 'knd_name', value: kind.name },
      { column: 'knd_icon', value: kind.icon },
      { column: 'knd_sort', value: kind.sort }
    ]
  })
  return result.ok
}

export async function updateKind(
  caller: string,
  kndid: number,
  kind: Omit<Kind, 'kndid'>
): Promise<boolean> {
  const result = await table_update({
    caller,
    table: TABLE,
    columnValuePairs: [
      { column: 'knd_name', value: kind.name },
      { column: 'knd_icon', value: kind.icon },
      { column: 'knd_sort', value: kind.sort }
    ],
    whereColumnValuePairs: [{ column: 'knd_kndid', value: kndid }]
  })
  return result.ok
}

export async function deleteKind(caller: string, kndid: number): Promise<boolean> {
  const result = await table_delete({
    caller,
    table: TABLE,
    whereColumnValuePairs: [{ column: 'knd_kndid', value: kndid }]
  })
  return result.ok
}

//----------------------------------------------------------------------------------
//  mapKind — DB row (knd_* columns) → Kind
//----------------------------------------------------------------------------------
function mapKind(row: Record<string, unknown>): Kind {
  const kind: Kind = {
    kndid: Number(row.knd_kndid),
    name: String(row.knd_name),
    icon: row.knd_icon == null ? null : String(row.knd_icon),
    sort: Number(row.knd_sort)
  }
  return kind
}
