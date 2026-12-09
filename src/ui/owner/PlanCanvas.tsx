'use client'

//==============================================================================================
//  1) DESCRIPTION
//    PlanCanvas — renders the floor-plan SVG (source markup inlined into one <svg> that also
//    carries a marker overlay, so both share the viewBox coordinate space). Clicking a marker
//    selects that row. While `placing` is true, clicking the plan background reports the
//    pointer position via onPlace (point markers — rooms, items). While `placingRect` is true,
//    dragging on the background reports the dragged rectangle via onPlaceRect (area markers).
//
//    Parameters:
//      svgInner    — inner markup of docs/floorplan/floorplan.svg (from readFloorPlan)
//      viewBox     — the plan's viewBox attribute
//      markers     — points/rectangles to draw on the overlay (a marker with w/h draws as a
//                    rectangle; without, as a pin)
//      placing     — when true, a background click calls onPlace
//      placingRect — when true, a background drag calls onPlaceRect on release
//      onPlace     — (x, y) in viewBox units, rounded
//      onPlaceRect — (x, y, w, h) in viewBox units — x/y is the top-left corner
//      onSelectMarker — a marker's id was clicked
//==============================================================================================

import { useRef, useState } from 'react'

export type PlanMarker = {
  id: number
  x: number
  y: number
  w?: number | null
  h?: number | null
  label: string
  colour: string
  selected: boolean
}

type Props = {
  svgInner: string
  viewBox: string
  markers: PlanMarker[]
  placing: boolean
  placingRect: boolean
  onPlace: (x: number, y: number) => void
  onPlaceRect: (x: number, y: number, w: number, h: number) => void
  onSelectMarker: (id: number) => void
}

const MIN_RECT_SIZE = 10

export function PlanCanvas({
  svgInner,
  viewBox,
  markers,
  placing,
  placingRect,
  onPlace,
  onPlaceRect,
  onSelectMarker
}: Props): React.JSX.Element {
  const svgRef = useRef<SVGSVGElement>(null)
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null)
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null)

  const numbers = viewBox.split(/[\s,]+/).map(Number)
  const vbWidth = Number.isFinite(numbers[2]) && numbers[2] > 0 ? numbers[2] : 1000
  const vbHeight = Number.isFinite(numbers[3]) && numbers[3] > 0 ? numbers[3] : 1000

  //----------------------------------------------------------------------------------------------
  //  toViewBox — a screen pointer position → viewBox coordinates, or null if unavailable
  //----------------------------------------------------------------------------------------------
  function toViewBox(clientX: number, clientY: number): { x: number; y: number } | null {
    const svg = svgRef.current
    if (svg === null) {
      return null
    }
    const ctm = svg.getScreenCTM()
    if (ctm === null) {
      return null
    }
    const point = svg.createSVGPoint()
    point.x = clientX
    point.y = clientY
    const local = point.matrixTransform(ctm.inverse())
    const result = { x: Math.round(local.x), y: Math.round(local.y) }
    return result
  }

  function handleBackgroundClick(e: React.MouseEvent<SVGRectElement>): void {
    if (!placing) {
      return
    }
    const coords = toViewBox(e.clientX, e.clientY)
    if (coords !== null) {
      onPlace(coords.x, coords.y)
    }
  }

  function handleMouseDown(e: React.MouseEvent<SVGRectElement>): void {
    if (!placingRect) {
      return
    }
    const coords = toViewBox(e.clientX, e.clientY)
    if (coords !== null) {
      setDragStart(coords)
      setDragCurrent(coords)
    }
  }

  function handleMouseMove(e: React.MouseEvent<SVGRectElement>): void {
    if (!placingRect || dragStart === null) {
      return
    }
    const coords = toViewBox(e.clientX, e.clientY)
    if (coords !== null) {
      setDragCurrent(coords)
    }
  }

  function handleMouseUp(e: React.MouseEvent<SVGRectElement>): void {
    if (!placingRect || dragStart === null) {
      return
    }
    const coords = toViewBox(e.clientX, e.clientY) ?? dragCurrent
    if (coords !== null) {
      const x = Math.min(dragStart.x, coords.x)
      const y = Math.min(dragStart.y, coords.y)
      const w = Math.max(Math.abs(coords.x - dragStart.x), MIN_RECT_SIZE)
      const h = Math.max(Math.abs(coords.y - dragStart.y), MIN_RECT_SIZE)
      onPlaceRect(x, y, w, h)
    }
    setDragStart(null)
    setDragCurrent(null)
  }

  const dragRect =
    dragStart !== null && dragCurrent !== null
      ? {
          x: Math.min(dragStart.x, dragCurrent.x),
          y: Math.min(dragStart.y, dragCurrent.y),
          w: Math.abs(dragCurrent.x - dragStart.x),
          h: Math.abs(dragCurrent.y - dragStart.y)
        }
      : null

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      className={`h-auto w-full border border-gray-300 ${placing || placingRect ? 'cursor-crosshair' : ''}`}
    >
      <g dangerouslySetInnerHTML={{ __html: svgInner }} />

      <rect
        x={0}
        y={0}
        width={vbWidth}
        height={vbHeight}
        fill='transparent'
        pointerEvents={placing || placingRect ? 'all' : 'none'}
        onClick={handleBackgroundClick}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      />

      {dragRect !== null && (
        <rect
          x={dragRect.x}
          y={dragRect.y}
          width={dragRect.w}
          height={dragRect.h}
          fill='none'
          stroke='#111827'
          strokeWidth={3}
          strokeDasharray='10 6'
        />
      )}

      {markers.map(function renderMarker(marker) {
        if (marker.w != null && marker.h != null) {
          return (
            <g key={marker.id} className='cursor-pointer' onClick={() => onSelectMarker(marker.id)}>
              <rect
                x={marker.x}
                y={marker.y}
                width={marker.w}
                height={marker.h}
                fill={marker.colour}
                fillOpacity={marker.selected ? 0.35 : 0.18}
                stroke={marker.colour}
                strokeWidth={marker.selected ? 5 : 3}
              />
              <text
                x={marker.x + 8}
                y={marker.y + 30}
                fontSize={26}
                fill='#111827'
                stroke='#ffffff'
                strokeWidth={5}
                paintOrder='stroke'
              >
                {marker.label}
              </text>
            </g>
          )
        }

        return (
          <g
            key={marker.id}
            transform={`translate(${marker.x} ${marker.y})`}
            className='cursor-pointer'
            onClick={() => onSelectMarker(marker.id)}
          >
            <circle
              r={marker.selected ? 24 : 16}
              fill={marker.colour}
              fillOpacity={0.85}
              stroke='#ffffff'
              strokeWidth={3}
            />
            <text
              x={28}
              y={8}
              fontSize={30}
              fill='#111827'
              stroke='#ffffff'
              strokeWidth={6}
              paintOrder='stroke'
            >
              {marker.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
