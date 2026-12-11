# PLAN_shared-components — rs7-bristol-house

## Title
Replace raw native controls with rs7-shared components

Update 2026-12-11 (user): rs7-shared is NOT changing — no new selectable-list component, no
#reinstall to pick one up. Use the components rs7-shared already has; selectable list rows = one
MyTab per row, active = selected.

| file:line | raw control now | replacement |
|---|---|---|
| src/ui/owner/PlanAdmin.tsx:344 | `<button>` tabs, one per pane (`switchPane(tab)`), active tab dark | `MyTab variant='pill' active={tab === pane}`, overrideClass `text-sm capitalize` (keeps current size + capitalised labels) |
| src/ui/owner/PlanAdmin.tsx:378 | `<button>` rows, one per plan row (`selectRow(row.id)`), selected row dark | `MyTab variant='pill' active={row.id === selectedId}`, overrideClass `px-2` (keeps current wrapped-chip layout) |

Behaviour stays identical; only the controls change. Active/selected colour becomes MyTab's
standard pill colours (blue active / white-grey inactive) instead of the hand-rolled gray-900.

## Plan
- [x] ~~#reinstall to pick up new rs7-shared~~ — dropped, rs7-shared not changing (user update 2026-12-11)
- [x] Read MyTab props from installed rs7-shared (CONSUMING_PROJECTS.md + src/components/MyTab.tsx)
- [x] PlanAdmin.tsx:344 — replace the `<button>` tabs with MyTab (pill)
- [x] PlanAdmin.tsx:378 — replace the `<button>` row list with one MyTab (pill) per row
- [x] npx tsc --noEmit — clean
- [x] User tests owner > Plan admin: switch tabs, select rows, highlighted row — tested OK (2026-12-11)

## Changes
- src/ui/owner/PlanAdmin.tsx — added `import { MyTab } from 'rs7-shared/MyTab'`; pane tabs are now
  `MyTab variant='pill'` (active = current pane, overrideClass `text-sm capitalize`); row picker is
  one `MyTab variant='pill'` per row (active = selectedId, overrideClass `px-2`). onClick handlers
  (switchPane / selectRow) unchanged. Grep of src/ finds no remaining raw button/input/select/textarea.
- npx tsc --noEmit — clean (exit 0).

## Testing
- [ ] Open /owner, Plan tab: the four pane tabs (items, rooms, areas, kinds) show capitalised; the active one is highlighted
- [ ] Click each tab: highlight moves, row list and form switch to that pane, form clears
- [ ] Click a row chip: it highlights, the form loads that row, and its marker is selected on the plan
- [ ] Click a marker on the plan: the matching row chip highlights
- [ ] Click "+ New": no row chip is highlighted, form clears
