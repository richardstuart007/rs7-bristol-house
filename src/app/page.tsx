//==============================================================================================
//  1) DESCRIPTION
//    HomePage — the public Bristol House page. The title plus the floor plan; guest info
//    sections, plan markers and search come later.
//==============================================================================================

import { readFloorPlan } from '@/src/lib/floorplan'
import { FloorPlanSvg } from '@/src/ui/FloorPlanSvg'

export default async function HomePage(): Promise<React.JSX.Element> {
  const plan = await readFloorPlan()

  return (
    <div className='max-w-3xl space-y-4 p-4'>
      <h1 className='text-2xl font-bold'>Bristol House</h1>
      <FloorPlanSvg svgInner={plan.inner} viewBox={plan.viewBox} />
    </div>
  )
}
