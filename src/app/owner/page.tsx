//==============================================================================================
//  1) DESCRIPTION
//    Page — the /owner index: a rs7-shared OwnerPage with the project's own Plan and
//    Content tabs plus the shared Logging, Cache and Session Storage tabs. Reads the floor
//    plan on the server and hands its markup to the Plan tab.
//==============================================================================================

import OwnerPage from 'rs7-shared/OwnerPage'
import OwnerTableLogging from 'rs7-shared/OwnerTableLogging'
import OwnerTableCache from 'rs7-shared/OwnerTableCache'
import OwnerTableSessionStorage from 'rs7-shared/OwnerTableSessionStorage'
import { readFloorPlan } from '@/src/lib/floorplan'
import { PlanAdminLoader } from '@/src/ui/owner/PlanAdminLoader'
import { ContentAdminLoader } from '@/src/ui/owner/ContentAdminLoader'

export default async function Page() {
  const plan = await readFloorPlan()

  return (
    <OwnerPage
      persistKey='owner-main'
      tabs={[
        {
          label: 'Plan',
          content: <PlanAdminLoader svgInner={plan.inner} viewBox={plan.viewBox} />
        },
        { label: 'Content', content: <ContentAdminLoader /> },
        { label: 'Logging', content: <OwnerTableLogging /> },
        { label: 'Cache', content: <OwnerTableCache /> },
        { label: 'Session Storage', content: <OwnerTableSessionStorage /> },
      ]}
    />
  )
}
