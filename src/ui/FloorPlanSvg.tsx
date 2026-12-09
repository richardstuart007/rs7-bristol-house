//==============================================================================================
//  1) DESCRIPTION
//    FloorPlanSvg — read-only inline render of the flat's floor plan. The source markup is
//    dropped into one <svg> that carries the plan's own viewBox, scaled to the container
//    width; the wrapper scrolls for the tall portrait plan on small screens.
//
//    Parameters:
//      svgInner — inner markup of docs/floorplan/floorplan.svg (from readFloorPlan)
//      viewBox  — the plan's viewBox attribute
//==============================================================================================

type Props = {
  svgInner: string
  viewBox: string
}

export function FloorPlanSvg({ svgInner, viewBox }: Props): React.JSX.Element {
  return (
    <div className='w-full overflow-auto'>
      <svg
        viewBox={viewBox}
        className='h-auto w-full'
        role='img'
        aria-label='Floor plan of the flat'
      >
        <g dangerouslySetInnerHTML={{ __html: svgInner }} />
      </svg>
    </div>
  )
}
