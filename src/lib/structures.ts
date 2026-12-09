//==============================================================================================
//  1) DESCRIPTION
//    structures — row types for the Bristol House Phase-2 tables. Field names are the
//    database column names with the table-identifier prefix stripped (global CLAUDE.md
//    "Variable naming"): rom_svg_id → svgId, itm_show_default → showDefault, etc.
//==============================================================================================

export type Room = {
  romid: number
  name: string
  svgId: string | null
  x: number | null
  y: number | null
  sort: number
}

export type Area = {
  areid: number
  romid: number
  name: string
  x: number | null
  y: number | null
  w: number | null
  h: number | null
  colour: string | null
  sort: number
}

export type Kind = {
  kndid: number
  name: string
  icon: string | null
  sort: number
}

export type Item = {
  itmid: number
  label: string
  kndid: number
  romid: number
  areid: number | null
  position: string | null
  x: number | null
  y: number | null
  aliases: string | null
  help: string | null
  showDefault: boolean
  sort: number
}

export type Content = {
  cntid: number
  section: string
  key: string
  label: string
  value: string
  sort: number
}
