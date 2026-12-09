'use client'

//==============================================================================================
//  1) DESCRIPTION
//    ContentAdminLoader — client wrapper that loads ContentAdmin with
//    next/dynamic({ ssr: false }), per CONSUMING_PROJECTS.md §10 (admin components with
//    inputs are dynamic/ssr:false to avoid hydration mismatches from browser extensions).
//==============================================================================================

import dynamic from 'next/dynamic'

const ContentAdminDynamic = dynamic(
  () => import('./ContentAdmin').then((mod) => mod.ContentAdmin),
  { ssr: false }
)

export function ContentAdminLoader(): React.JSX.Element {
  return <ContentAdminDynamic />
}
