//==============================================================================================
//  1) DESCRIPTION
//    floorplan — server-only helper that reads docs/floorplan/floorplan.svg and returns the
//    inner markup (everything inside the root <svg>) plus its viewBox, so a component can
//    render it as one inline <svg> with an overlay layer sharing the same coordinate space.
//
//    Returns (readFloorPlan):
//      inner   — the markup between <svg …> and </svg>, verbatim
//      viewBox — the root <svg> viewBox attribute (falls back to the known plan size)
//      width   — viewBox width  (3rd viewBox number)
//      height  — viewBox height (4th viewBox number)
//
//  2) NOTES
//    Reads from the repo's docs/ folder via process.cwd(), which works in local dev. If the
//    app is ever deployed serverless (e.g. Vercel), move the SVG under public/ or import it
//    so it is included in the bundle.
//==============================================================================================

import { readFile } from 'node:fs/promises'
import path from 'node:path'

const FALLBACK_VIEWBOX = '0 0 1683.6 2383.92'

export type FloorPlan = {
  inner: string
  viewBox: string
  width: number
  height: number
}

export async function readFloorPlan(): Promise<FloorPlan> {
  const file = path.join(process.cwd(), 'docs', 'floorplan', 'floorplan.svg')
  const raw = await readFile(file, 'utf8')

  //
  //  Isolate the root <svg …> open tag, then take everything up to the final
  //  </svg> as the inner markup (drops the XML prolog and DOCTYPE too).
  //
  const openMatch = raw.match(/<svg\b[^>]*>/i)
  const openTag = openMatch ? openMatch[0] : ''
  const innerStart = openMatch ? (openMatch.index ?? 0) + openTag.length : 0
  const closeIndex = raw.lastIndexOf('</svg>')
  const inner = closeIndex >= 0 ? raw.slice(innerStart, closeIndex) : raw

  const viewBoxMatch = openTag.match(/viewBox="([^"]+)"/i)
  const viewBox = viewBoxMatch ? viewBoxMatch[1] : FALLBACK_VIEWBOX

  const numbers = viewBox.split(/[\s,]+/).map(Number)
  const width = Number.isFinite(numbers[2]) && numbers[2] > 0 ? numbers[2] : 1683.6
  const height = Number.isFinite(numbers[3]) && numbers[3] > 0 ? numbers[3] : 2383.92

  const plan: FloorPlan = { inner, viewBox, width, height }
  return plan
}
