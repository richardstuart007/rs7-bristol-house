'use client'

//==============================================================================================
//  1) DESCRIPTION
//    PlanAdmin — the /owner "Plan" tab. Maintains the four Phase-2 tables against the floor
//    plan: Rooms, Areas, Kinds and Items. One entity is edited at a time via a single form.
//    Rooms/Items are placed with a single click ("Place on plan" arms it, fills x/y). Areas
//    are placed by dragging out a coloured, named rectangle ("Draw on plan" arms it, fills
//    x/y/w/h) — used both for guest wayfinding regions and for marking up floor-plan issues
//    to discuss. All reads/writes go through the src/lib/{rooms,areas,kinds,items}.ts server
//    actions.
//
//    Parameters:
//      svgInner — inner markup of docs/floorplan/floorplan.svg (from readFloorPlan)
//      viewBox  — the plan's viewBox attribute
//
//  2) NOTES
//    Loaded via PlanAdminLoader with next/dynamic({ ssr: false }) per CONSUMING_PROJECTS §10.
//==============================================================================================

import { useEffect, useState } from 'react'
import { MyInput } from 'rs7-shared/MyInput'
import { MyButton } from 'rs7-shared/MyButton'
import { MyTextarea } from 'rs7-shared/MyTextarea'
import { MyToggle } from 'rs7-shared/MyToggle'
import { MyConfirmDialog, ConfirmDialogInt } from 'rs7-shared/MyConfirmDialog'
import MySelect from 'rs7-shared/MySelect'
import { Room, Area, Kind, Item } from '@/src/lib/structures'
import { fetchRooms, writeRoom, updateRoom, deleteRoom } from '@/src/lib/rooms'
import { fetchAreas, writeArea, updateArea, deleteArea } from '@/src/lib/areas'
import { fetchKinds, writeKind, updateKind, deleteKind } from '@/src/lib/kinds'
import { fetchItemsLive, writeItem, updateItem, deleteItem } from '@/src/lib/items'
import { KIND_MARKER_STYLE, KIND_MARKER_STYLE_DEFAULT } from '@/src/lib/constants'
import { PlanCanvas, PlanMarker } from '@/src/ui/owner/PlanCanvas'

const CALLER = 'PlanAdmin'

type Pane = 'rooms' | 'areas' | 'kinds' | 'items'
const PANES: Pane[] = ['items', 'rooms', 'areas', 'kinds']

const CONFIRM_CLOSED: ConfirmDialogInt = {
  isOpen: false,
  title: '',
  subTitle: '',
  onConfirm: () => {}
}

type FormState = {
  name: string
  svgId: string
  roomId: string
  areaId: string
  kindId: string
  label: string
  icon: string
  position: string
  aliases: string
  help: string
  showDefault: boolean
  x: string
  y: string
  w: string
  h: string
  colour: string
  sort: string
}

const EMPTY_FORM: FormState = {
  name: '',
  svgId: '',
  roomId: '',
  areaId: '',
  kindId: '',
  label: '',
  icon: '',
  position: '',
  aliases: '',
  help: '',
  showDefault: false,
  x: '',
  y: '',
  w: '',
  h: '',
  colour: '#3b82f6',
  sort: '0'
}

type Props = {
  svgInner: string
  viewBox: string
}

export function PlanAdmin({ svgInner, viewBox }: Props): React.JSX.Element {
  const [pane, setPane] = useState<Pane>('items')
  const [rooms, setRooms] = useState<Room[]>([])
  const [areas, setAreas] = useState<Area[]>([])
  const [kinds, setKinds] = useState<Kind[]>([])
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [busy, setBusy] = useState<boolean>(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [placing, setPlacing] = useState<boolean>(false)
  const [placingRect, setPlacingRect] = useState<boolean>(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInt>(CONFIRM_CLOSED)

  useEffect(() => {
    async function load(): Promise<void> {
      await reloadAll()
    }
    load()
  }, [])

  //----------------------------------------------------------------------------------------------
  //  reloadAll — refetch all four tables (live) and clear the current selection
  //----------------------------------------------------------------------------------------------
  async function reloadAll(): Promise<void> {
    setLoading(true)
    const [nextRooms, nextAreas, nextKinds, nextItems] = await Promise.all([
      fetchRooms(CALLER),
      fetchAreas(CALLER),
      fetchKinds(CALLER),
      fetchItemsLive(CALLER)
    ])
    setRooms(nextRooms)
    setAreas(nextAreas)
    setKinds(nextKinds)
    setItems(nextItems)
    startNew()
    setLoading(false)
  }

  //----------------------------------------------------------------------------------------------
  //  switchPane — change the active entity and reset the form
  //----------------------------------------------------------------------------------------------
  function switchPane(next: Pane): void {
    setPane(next)
    setSelectedId(null)
    setForm(EMPTY_FORM)
    setPlacing(false)
    setPlacingRect(false)
  }

  //----------------------------------------------------------------------------------------------
  //  startNew — clear the form to add a fresh row of the active pane
  //----------------------------------------------------------------------------------------------
  function startNew(): void {
    setSelectedId(null)
    setForm(EMPTY_FORM)
    setPlacing(false)
    setPlacingRect(false)
  }

  //----------------------------------------------------------------------------------------------
  //  selectRow — load an existing row of the active pane into the form
  //----------------------------------------------------------------------------------------------
  function selectRow(id: number): void {
    setPlacing(false)
    setPlacingRect(false)
    setSelectedId(id)
    if (pane === 'rooms') {
      const room = rooms.find((r) => r.romid === id)
      if (room !== undefined) {
        setForm({
          ...EMPTY_FORM,
          name: room.name,
          svgId: room.svgId ?? '',
          x: numToStr(room.x),
          y: numToStr(room.y),
          sort: String(room.sort)
        })
      }
      return
    }
    if (pane === 'areas') {
      const area = areas.find((a) => a.areid === id)
      if (area !== undefined) {
        setForm({
          ...EMPTY_FORM,
          name: area.name,
          roomId: String(area.romid),
          x: numToStr(area.x),
          y: numToStr(area.y),
          w: numToStr(area.w),
          h: numToStr(area.h),
          colour: area.colour ?? EMPTY_FORM.colour,
          sort: String(area.sort)
        })
      }
      return
    }
    if (pane === 'kinds') {
      const kind = kinds.find((k) => k.kndid === id)
      if (kind !== undefined) {
        setForm({
          ...EMPTY_FORM,
          name: kind.name,
          icon: kind.icon ?? '',
          sort: String(kind.sort)
        })
      }
      return
    }
    const item = items.find((i) => i.itmid === id)
    if (item !== undefined) {
      setForm({
        ...EMPTY_FORM,
        label: item.label,
        kindId: String(item.kndid),
        roomId: String(item.romid),
        areaId: item.areid === null ? '' : String(item.areid),
        position: item.position ?? '',
        aliases: item.aliases ?? '',
        help: item.help ?? '',
        showDefault: item.showDefault,
        x: numToStr(item.x),
        y: numToStr(item.y),
        sort: String(item.sort)
      })
    }
  }

  //----------------------------------------------------------------------------------------------
  //  handlePlace — a plan click while placing: fill x/y and disarm
  //----------------------------------------------------------------------------------------------
  function handlePlace(x: number, y: number): void {
    setForm((prev) => ({ ...prev, x: String(x), y: String(y) }))
    setPlacing(false)
  }

  //----------------------------------------------------------------------------------------------
  //  handlePlaceRect — a plan drag while placingRect: fill x/y/w/h and disarm
  //----------------------------------------------------------------------------------------------
  function handlePlaceRect(x: number, y: number, w: number, h: number): void {
    setForm((prev) => ({ ...prev, x: String(x), y: String(y), w: String(w), h: String(h) }))
    setPlacingRect(false)
  }

  //----------------------------------------------------------------------------------------------
  //  save — write or update the current form, dispatched by pane
  //----------------------------------------------------------------------------------------------
  async function save(): Promise<void> {
    setBusy(true)
    if (pane === 'rooms') {
      const payload = {
        name: form.name.trim(),
        svgId: emptyToNull(form.svgId),
        x: strToNum(form.x),
        y: strToNum(form.y),
        sort: strToInt(form.sort)
      }
      await (selectedId === null
        ? writeRoom(CALLER, payload)
        : updateRoom(CALLER, selectedId, payload))
    } else if (pane === 'areas') {
      const payload = {
        romid: strToInt(form.roomId),
        name: form.name.trim(),
        x: strToNum(form.x),
        y: strToNum(form.y),
        w: strToNum(form.w),
        h: strToNum(form.h),
        colour: emptyToNull(form.colour),
        sort: strToInt(form.sort)
      }
      await (selectedId === null
        ? writeArea(CALLER, payload)
        : updateArea(CALLER, selectedId, payload))
    } else if (pane === 'kinds') {
      const payload = {
        name: form.name.trim(),
        icon: emptyToNull(form.icon),
        sort: strToInt(form.sort)
      }
      await (selectedId === null
        ? writeKind(CALLER, payload)
        : updateKind(CALLER, selectedId, payload))
    } else {
      const payload = {
        label: form.label.trim(),
        kndid: strToInt(form.kindId),
        romid: strToInt(form.roomId),
        areid: form.areaId === '' ? null : strToInt(form.areaId),
        position: emptyToNull(form.position),
        x: strToNum(form.x),
        y: strToNum(form.y),
        aliases: emptyToNull(form.aliases),
        help: emptyToNull(form.help),
        showDefault: form.showDefault,
        sort: strToInt(form.sort)
      }
      await (selectedId === null
        ? writeItem(CALLER, payload)
        : updateItem(CALLER, selectedId, payload))
    }
    await reloadAll()
    setBusy(false)
  }

  //----------------------------------------------------------------------------------------------
  //  remove — confirm, then delete the selected row
  //----------------------------------------------------------------------------------------------
  function remove(): void {
    if (selectedId === null) {
      return
    }
    const id = selectedId
    setConfirmDialog({
      isOpen: true,
      title: `Delete ${pane.slice(0, -1)}`,
      subTitle: form.label !== '' ? form.label : form.name,
      onConfirm: async function onConfirm(): Promise<void> {
        setBusy(true)
        if (pane === 'rooms') {
          await deleteRoom(CALLER, id)
        } else if (pane === 'areas') {
          await deleteArea(CALLER, id)
        } else if (pane === 'kinds') {
          await deleteKind(CALLER, id)
        } else {
          await deleteItem(CALLER, id)
        }
        setConfirmDialog(CONFIRM_CLOSED)
        await reloadAll()
        setBusy(false)
      }
    })
  }

  if (loading) {
    return <p className='p-4 text-sm text-gray-500'>Loading plan data…</p>
  }

  const markers = buildMarkers(pane, rooms, areas, items, kinds, selectedId)
  const rowList = paneRows(pane, rooms, areas, kinds, items)
  const canPlace = pane !== 'kinds'

  return (
    <div className='p-4'>
      <div className='mb-3 flex gap-2'>
        {PANES.map(function renderTab(tab) {
          const active = tab === pane
          return (
            <button
              key={tab}
              type='button'
              onClick={() => switchPane(tab)}
              className={`rounded px-3 py-1 text-sm capitalize ${
                active ? 'bg-gray-900 text-white' : 'border border-gray-300 text-gray-700'
              }`}
            >
              {tab}
            </button>
          )
        })}
      </div>

      <div className='flex flex-col gap-6 lg:flex-row'>
        <div className='lg:w-1/2'>
          <PlanCanvas
            svgInner={svgInner}
            viewBox={viewBox}
            markers={markers}
            placing={placing}
            placingRect={placingRect}
            onPlace={handlePlace}
            onPlaceRect={handlePlaceRect}
            onSelectMarker={selectRow}
          />
        </div>

        <div className='space-y-4 lg:w-1/2'>
          <div className='flex flex-wrap gap-2'>
            <MyButton onClick={startNew}>+ New</MyButton>
            {rowList.map(function renderRowButton(row) {
              const selected = row.id === selectedId
              return (
                <button
                  key={row.id}
                  type='button'
                  onClick={() => selectRow(row.id)}
                  className={`rounded px-2 py-1 text-xs ${
                    selected
                      ? 'bg-gray-900 text-white'
                      : 'border border-gray-300 text-gray-700'
                  }`}
                >
                  {row.label}
                </button>
              )
            })}
          </div>

          <div className='space-y-2 rounded border border-gray-200 p-3'>
            {pane === 'items' && (
              <>
                <Labelled label='Label'>
                  <MyInput
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                  />
                </Labelled>
                <Labelled label='Kind'>
                  <MySelect
                    includeBlank
                    value={form.kindId}
                    options={kinds.map((k) => ({ value: String(k.kndid), label: k.name }))}
                    onChange={(e) => setForm({ ...form, kindId: e.target.value })}
                  />
                </Labelled>
                <Labelled label='Room'>
                  <MySelect
                    includeBlank
                    value={form.roomId}
                    options={rooms.map((r) => ({ value: String(r.romid), label: r.name }))}
                    onChange={(e) => setForm({ ...form, roomId: e.target.value, areaId: '' })}
                  />
                </Labelled>
                <Labelled label='Area (optional)'>
                  <MySelect
                    includeBlank
                    value={form.areaId}
                    options={areas
                      .filter((a) => String(a.romid) === form.roomId)
                      .map((a) => ({ value: String(a.areid), label: a.name }))}
                    onChange={(e) => setForm({ ...form, areaId: e.target.value })}
                  />
                </Labelled>
                <Labelled label='Position'>
                  <MyInput
                    value={form.position}
                    placeholder='e.g. top shelf'
                    onChange={(e) => setForm({ ...form, position: e.target.value })}
                  />
                </Labelled>
                <Labelled label='Aliases'>
                  <MyInput
                    value={form.aliases}
                    placeholder='space-separated synonyms'
                    onChange={(e) => setForm({ ...form, aliases: e.target.value })}
                  />
                </Labelled>
                <Labelled label='Help'>
                  <MyTextarea
                    value={form.help}
                    rows={2}
                    onChange={(e) => setForm({ ...form, help: e.target.value })}
                  />
                </Labelled>
                <Labelled label='Show on plan by default'>
                  <MyToggle
                    inputName='showDefault'
                    inputValue={form.showDefault}
                    onChange={(e) => setForm({ ...form, showDefault: e.target.checked })}
                  />
                </Labelled>
              </>
            )}

            {(pane === 'rooms' || pane === 'areas' || pane === 'kinds') && (
              <Labelled label='Name'>
                <MyInput
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Labelled>
            )}

            {pane === 'rooms' && (
              <Labelled label='SVG group id (optional)'>
                <MyInput
                  value={form.svgId}
                  placeholder='e.g. Balcony'
                  onChange={(e) => setForm({ ...form, svgId: e.target.value })}
                />
              </Labelled>
            )}

            {pane === 'areas' && (
              <>
                <Labelled label='Room'>
                  <MySelect
                    includeBlank
                    value={form.roomId}
                    options={rooms.map((r) => ({ value: String(r.romid), label: r.name }))}
                    onChange={(e) => setForm({ ...form, roomId: e.target.value })}
                  />
                </Labelled>
                <Labelled label='Colour'>
                  <MyInput
                    type='color'
                    value={form.colour}
                    overrideClass='h-8 w-16 rounded border border-gray-300'
                    onChange={(e) => setForm({ ...form, colour: e.target.value })}
                  />
                </Labelled>
              </>
            )}

            {pane === 'kinds' && (
              <Labelled label='Icon key (optional)'>
                <MyInput
                  value={form.icon}
                  onChange={(e) => setForm({ ...form, icon: e.target.value })}
                />
              </Labelled>
            )}

            {canPlace && pane === 'areas' && (
              <Labelled label='Plan rectangle'>
                <div className='flex items-center gap-2'>
                  <span className='font-mono text-xs text-gray-600'>
                    {form.w === '' || form.h === ''
                      ? '—'
                      : `${form.x}, ${form.y}  ${form.w}×${form.h}`}
                  </span>
                  <MyButton onClick={() => setPlacingRect(true)}>
                    {placingRect ? 'Drag on the plan…' : 'Draw on plan'}
                  </MyButton>
                  {(form.w !== '' || form.h !== '') && (
                    <MyButton
                      onClick={() => setForm({ ...form, x: '', y: '', w: '', h: '' })}
                    >
                      Clear
                    </MyButton>
                  )}
                </div>
              </Labelled>
            )}

            {canPlace && pane !== 'areas' && (
              <Labelled label='Plan position'>
                <div className='flex items-center gap-2'>
                  <span className='font-mono text-xs text-gray-600'>
                    {form.x === '' || form.y === '' ? '—' : `${form.x}, ${form.y}`}
                  </span>
                  <MyButton onClick={() => setPlacing(true)}>
                    {placing ? 'Click the plan…' : 'Place on plan'}
                  </MyButton>
                  {(form.x !== '' || form.y !== '') && (
                    <MyButton onClick={() => setForm({ ...form, x: '', y: '' })}>Clear</MyButton>
                  )}
                </div>
              </Labelled>
            )}

            <Labelled label='Sort'>
              <MyInput
                value={form.sort}
                type='number'
                overrideClass='w-20 rounded border border-gray-300 px-2 py-1'
                onChange={(e) => setForm({ ...form, sort: e.target.value })}
              />
            </Labelled>

            <div className='flex gap-2 pt-1'>
              <MyButton disabled={busy} onClick={save}>
                {selectedId === null ? 'Add' : 'Save'}
              </MyButton>
              {selectedId !== null && (
                <MyButton disabled={busy} onClick={remove}>
                  Delete
                </MyButton>
              )}
            </div>
          </div>
        </div>
      </div>

      <MyConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog} />
    </div>
  )
}

//----------------------------------------------------------------------------------------------
//  Labelled — a form field label above its control
//----------------------------------------------------------------------------------------------
function Labelled({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <label className='block text-xs text-gray-600'>
      <span className='mb-0.5 block font-medium text-gray-800'>{label}</span>
      {children}
    </label>
  )
}

//----------------------------------------------------------------------------------------------
//  buildMarkers — the overlay points for the active pane
//----------------------------------------------------------------------------------------------
function buildMarkers(
  pane: Pane,
  rooms: Room[],
  areas: Area[],
  items: Item[],
  kinds: Kind[],
  selectedId: number | null
): PlanMarker[] {
  if (pane === 'rooms') {
    const placed = rooms.filter((r) => r.x !== null && r.y !== null)
    return placed.map((r) => ({
      id: r.romid,
      x: r.x as number,
      y: r.y as number,
      label: r.name,
      colour: '#0f766e',
      selected: r.romid === selectedId
    }))
  }
  if (pane === 'areas') {
    const placed = areas.filter((a) => a.x !== null && a.y !== null)
    return placed.map((a) => ({
      id: a.areid,
      x: a.x as number,
      y: a.y as number,
      w: a.w,
      h: a.h,
      label: a.name,
      colour: a.colour ?? '#7c3aed',
      selected: a.areid === selectedId
    }))
  }
  if (pane === 'items') {
    const kindName = new Map(kinds.map((k) => [k.kndid, k.name]))
    const placed = items.filter((i) => i.x !== null && i.y !== null)
    return placed.map((i) => {
      const style = KIND_MARKER_STYLE[kindName.get(i.kndid) ?? ''] ?? KIND_MARKER_STYLE_DEFAULT
      return {
        id: i.itmid,
        x: i.x as number,
        y: i.y as number,
        label: i.label,
        colour: style.colour,
        selected: i.itmid === selectedId
      }
    })
  }
  return []
}

//----------------------------------------------------------------------------------------------
//  paneRows — { id, label } for the row-picker buttons of the active pane
//----------------------------------------------------------------------------------------------
function paneRows(
  pane: Pane,
  rooms: Room[],
  areas: Area[],
  kinds: Kind[],
  items: Item[]
): { id: number; label: string }[] {
  if (pane === 'rooms') {
    return rooms.map((r) => ({ id: r.romid, label: r.name }))
  }
  if (pane === 'areas') {
    return areas.map((a) => ({ id: a.areid, label: a.name }))
  }
  if (pane === 'kinds') {
    return kinds.map((k) => ({ id: k.kndid, label: k.name }))
  }
  return items.map((i) => ({ id: i.itmid, label: i.label }))
}

//----------------------------------------------------------------------------------------------
//  small parse / format helpers
//----------------------------------------------------------------------------------------------
function numToStr(value: number | null): string {
  const text = value === null ? '' : String(value)
  return text
}

function strToNum(text: string): number | null {
  if (text.trim() === '') {
    return null
  }
  const parsed = Number(text)
  const result = Number.isFinite(parsed) ? parsed : null
  return result
}

function strToInt(text: string): number {
  const parsed = parseInt(text, 10)
  const result = Number.isNaN(parsed) ? 0 : parsed
  return result
}

function emptyToNull(text: string): string | null {
  const trimmed = text.trim()
  const result = trimmed === '' ? null : trimmed
  return result
}
