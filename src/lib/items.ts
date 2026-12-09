'use server'

//==============================================================================================
//  1) DESCRIPTION
//    items — read/write the titm_item table (every placeable thing: appliance, furniture,
//    fixture, sanitary ware, small item). Each item is always in a room (itm_romid),
//    optionally narrowed to an area (itm_areid), with free-text itm_position and an
//    optional precise pin (itm_x/itm_y).
//
//    `caller` is threaded to the shared table_ functions for logging. fetchItems passes
//    skipCache: false (public guest read); fetchItemsLive passes skipCache: true (admin).
//    Kind / room / area names are resolved by the caller from its own lookups rather than
//    joined here.
//
//    Returns:
//      fetchItems / fetchItemsLive — Item[] ordered by itm_sort then itm_label
//      writeItem / updateItem / deleteItem — boolean ok flag
//==============================================================================================

import { table_fetch } from 'rs7-shared/table_fetch'
import { table_write } from 'rs7-shared/table_write'
import { table_update } from 'rs7-shared/table_update'
import { table_delete } from 'rs7-shared/table_delete'
import { Item } from '@/src/lib/structures'

const TABLE = 'titm_item'
const ORDER_BY = 'itm_sort, itm_label'

export async function fetchItems(caller: string): Promise<Item[]> {
  const result = await table_fetch({ caller, table: TABLE, orderBy: ORDER_BY })
  const items = result.data.map(mapItem)
  return items
}

export async function fetchItemsLive(caller: string): Promise<Item[]> {
  const result = await table_fetch({
    caller,
    table: TABLE,
    orderBy: ORDER_BY,
    skipCache: true
  })
  const items = result.data.map(mapItem)
  return items
}

export async function writeItem(caller: string, item: Omit<Item, 'itmid'>): Promise<boolean> {
  const result = await table_write({
    caller,
    table: TABLE,
    columnValuePairs: columnValuePairs(item)
  })
  return result.ok
}

export async function updateItem(
  caller: string,
  itmid: number,
  item: Omit<Item, 'itmid'>
): Promise<boolean> {
  const result = await table_update({
    caller,
    table: TABLE,
    columnValuePairs: columnValuePairs(item),
    whereColumnValuePairs: [{ column: 'itm_itmid', value: itmid }]
  })
  return result.ok
}

export async function deleteItem(caller: string, itmid: number): Promise<boolean> {
  const result = await table_delete({
    caller,
    table: TABLE,
    whereColumnValuePairs: [{ column: 'itm_itmid', value: itmid }]
  })
  return result.ok
}

//----------------------------------------------------------------------------------
//  columnValuePairs — Item (minus id) → the write/update column list
//----------------------------------------------------------------------------------
function columnValuePairs(item: Omit<Item, 'itmid'>) {
  const pairs = [
    { column: 'itm_label', value: item.label },
    { column: 'itm_kndid', value: item.kndid },
    { column: 'itm_romid', value: item.romid },
    { column: 'itm_areid', value: item.areid },
    { column: 'itm_position', value: item.position },
    { column: 'itm_x', value: item.x },
    { column: 'itm_y', value: item.y },
    { column: 'itm_aliases', value: item.aliases },
    { column: 'itm_help', value: item.help },
    { column: 'itm_show_default', value: item.showDefault },
    { column: 'itm_sort', value: item.sort }
  ]
  return pairs
}

//----------------------------------------------------------------------------------
//  mapItem — DB row (itm_* columns) → Item
//----------------------------------------------------------------------------------
function mapItem(row: Record<string, unknown>): Item {
  const item: Item = {
    itmid: Number(row.itm_itmid),
    label: String(row.itm_label),
    kndid: Number(row.itm_kndid),
    romid: Number(row.itm_romid),
    areid: row.itm_areid == null ? null : Number(row.itm_areid),
    position: row.itm_position == null ? null : String(row.itm_position),
    x: row.itm_x == null ? null : Number(row.itm_x),
    y: row.itm_y == null ? null : Number(row.itm_y),
    aliases: row.itm_aliases == null ? null : String(row.itm_aliases),
    help: row.itm_help == null ? null : String(row.itm_help),
    showDefault: Boolean(row.itm_show_default),
    sort: Number(row.itm_sort)
  }
  return item
}
