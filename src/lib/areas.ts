'use server'

//==============================================================================================
//  1) DESCRIPTION
//    areas — read/write the tare_area table (a labelled spot within one room — a named place
//    or a generic zone, drawn on the plan as a point (are_x/are_y) or, when are_w/are_h are
//    set, a coloured rectangle). `caller` is threaded to the shared table_ functions for
//    logging; reads pass skipCache: true.
//
//    Parameters (fetchAreas):
//      romid — optional; when given, only areas in that room are returned
//
//    Returns:
//      fetchAreas — Area[] ordered by are_sort then are_name (empty on any error)
//      writeArea / updateArea / deleteArea — boolean ok flag
//==============================================================================================

import { table_fetch } from 'rs7-shared/table_fetch'
import { table_write } from 'rs7-shared/table_write'
import { table_update } from 'rs7-shared/table_update'
import { table_delete } from 'rs7-shared/table_delete'
import { Area } from '@/src/lib/structures'

const TABLE = 'tare_area'

export async function fetchAreas(caller: string, romid?: number): Promise<Area[]> {
  const result = await table_fetch({
    caller,
    table: TABLE,
    whereColumnValuePairs:
      romid === undefined ? undefined : [{ column: 'are_romid', value: romid }],
    orderBy: 'are_sort, are_name',
    skipCache: true
  })

  const areas = result.data.map(mapArea)
  return areas
}

export async function writeArea(caller: string, area: Omit<Area, 'areid'>): Promise<boolean> {
  const result = await table_write({
    caller,
    table: TABLE,
    columnValuePairs: columnValuePairs(area)
  })
  return result.ok
}

export async function updateArea(
  caller: string,
  areid: number,
  area: Omit<Area, 'areid'>
): Promise<boolean> {
  const result = await table_update({
    caller,
    table: TABLE,
    columnValuePairs: columnValuePairs(area),
    whereColumnValuePairs: [{ column: 'are_areid', value: areid }]
  })
  return result.ok
}

export async function deleteArea(caller: string, areid: number): Promise<boolean> {
  const result = await table_delete({
    caller,
    table: TABLE,
    whereColumnValuePairs: [{ column: 'are_areid', value: areid }]
  })
  return result.ok
}

//----------------------------------------------------------------------------------
//  columnValuePairs — Area (minus id) → the write/update column list
//----------------------------------------------------------------------------------
function columnValuePairs(area: Omit<Area, 'areid'>) {
  const pairs = [
    { column: 'are_romid', value: area.romid },
    { column: 'are_name', value: area.name },
    { column: 'are_x', value: area.x },
    { column: 'are_y', value: area.y },
    { column: 'are_w', value: area.w },
    { column: 'are_h', value: area.h },
    { column: 'are_colour', value: area.colour },
    { column: 'are_sort', value: area.sort }
  ]
  return pairs
}

//----------------------------------------------------------------------------------
//  mapArea — DB row (are_* columns) → Area
//----------------------------------------------------------------------------------
function mapArea(row: Record<string, unknown>): Area {
  const area: Area = {
    areid: Number(row.are_areid),
    romid: Number(row.are_romid),
    name: String(row.are_name),
    x: row.are_x == null ? null : Number(row.are_x),
    y: row.are_y == null ? null : Number(row.are_y),
    w: row.are_w == null ? null : Number(row.are_w),
    h: row.are_h == null ? null : Number(row.are_h),
    colour: row.are_colour == null ? null : String(row.are_colour),
    sort: Number(row.are_sort)
  }
  return area
}
