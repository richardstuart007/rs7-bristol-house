'use client'

//==============================================================================================
//  1) DESCRIPTION
//    PlanAdminLoader — client wrapper that loads PlanAdmin with next/dynamic({ ssr: false })
//    per CONSUMING_PROJECTS.md §10 (admin components with inputs). Forwards the floor-plan
//    markup and viewBox read on the server.
//
//    Parameters:
//      svgInner — inner markup of docs/floorplan/floorplan.svg
//      viewBox  — the plan's viewBox attribute
//==============================================================================================

import dynamic from 'next/dynamic'

const PlanAdminDynamic = dynamic(() => import('./PlanAdmin').then((mod) => mod.PlanAdmin), {
  ssr: false
})

type Props = {
  svgInner: string
  viewBox: string
}

export function PlanAdminLoader(props: Props): React.JSX.Element {
  return <PlanAdminDynamic {...props} />
}
