'use server'

//==============================================================================================
//  1) DESCRIPTION
//    rooms — read/write the trom_room table (the flat's rooms, linked to the floor-plan
//    SVG via rom_svg_id). `caller` is threaded to the shared table_ functions for logging;
//    reads pass skipCache: true (live admin data).
//
//    Returns:
//      fetchRooms — Room[] ordered by rom_sort then rom_name (empty on any error)
//      writeRoom / updateRoom / deleteRoom — boolean ok flag
//==============================================================================================

import { table_fetch } from 'rs7-shared/table_fetch'
import { table_write } from 'rs7-shared/table_write'
import { table_update } from 'rs7-shared/table_update'
import { table_delete } from 'rs7-shared/table_delete'
import { Room } from '@/src/lib/structures'

const TABLE = 'trom_room'

export async function fetchRooms(caller: string): Promise<Room[]> {
  const result = await table_fetch({
    caller,
    table: TABLE,
    orderBy: 'rom_sort, rom_name',
    skipCache: true
  })

  const rooms = result.data.map(mapRoom)
  return rooms
}

export async function writeRoom(caller: string, room: Omit<Room, 'romid'>): Promise<boolean> {
  const result = await table_write({
    caller,
    table: TABLE,
    columnValuePairs: [
      { column: 'rom_name', value: room.name },
      { column: 'rom_svg_id', value: room.svgId },
      { column: 'rom_x', value: room.x },
      { column: 'rom_y', value: room.y },
      { column: 'rom_sort', value: room.sort }
    ]
  })
  return result.ok
}

export async function updateRoom(
  caller: string,
  romid: number,
  room: Omit<Room, 'romid'>
): Promise<boolean> {
  const result = await table_update({
    caller,
    table: TABLE,
    columnValuePairs: [
      { column: 'rom_name', value: room.name },
      { column: 'rom_svg_id', value: room.svgId },
      { column: 'rom_x', value: room.x },
      { column: 'rom_y', value: room.y },
      { column: 'rom_sort', value: room.sort }
    ],
    whereColumnValuePairs: [{ column: 'rom_romid', value: romid }]
  })
  return result.ok
}

export async function deleteRoom(caller: string, romid: number): Promise<boolean> {
  const result = await table_delete({
    caller,
    table: TABLE,
    whereColumnValuePairs: [{ column: 'rom_romid', value: romid }]
  })
  return result.ok
}

//----------------------------------------------------------------------------------
//  mapRoom — DB row (rom_* columns) → Room
//----------------------------------------------------------------------------------
function mapRoom(row: Record<string, unknown>): Room {
  const room: Room = {
    romid: Number(row.rom_romid),
    name: String(row.rom_name),
    svgId: row.rom_svg_id == null ? null : String(row.rom_svg_id),
    x: row.rom_x == null ? null : Number(row.rom_x),
    y: row.rom_y == null ? null : Number(row.rom_y),
    sort: Number(row.rom_sort)
  }
  return room
}
