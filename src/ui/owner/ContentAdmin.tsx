'use client'

//==============================================================================================
//  1) DESCRIPTION
//    ContentAdmin — the /owner "Content" tab. Lists tcnt_content rows grouped by section and
//    lets the host edit each row's label / value / sort in place, add new rows, and delete
//    rows. All reads/writes go through the src/lib/content.ts server actions (which use the
//    rs7-shared table_ functions).
//
//    Section + key are the row identity and are only set when adding — change them by
//    deleting and re-adding.
//
//  2) NOTES
//    Loaded via ContentAdminLoader with next/dynamic({ ssr: false }) per CONSUMING_PROJECTS
//    §10 (admin components with inputs).
//==============================================================================================

import { useEffect, useState } from 'react'
import { MyInput } from 'rs7-shared/MyInput'
import { MyButton } from 'rs7-shared/MyButton'
import { MyConfirmDialog, ConfirmDialogInt } from 'rs7-shared/MyConfirmDialog'
import { Content } from '@/src/lib/structures'
import {
  fetchContentLive,
  writeContent,
  updateContent,
  deleteContent
} from '@/src/lib/content'

const CALLER = 'ContentAdmin'

const CONFIRM_CLOSED: ConfirmDialogInt = {
  isOpen: false,
  title: '',
  subTitle: '',
  onConfirm: () => {}
}

type Draft = { label: string; value: string; sort: string }
type NewRow = { section: string; key: string; label: string; value: string; sort: string }

const NEW_ROW_EMPTY: NewRow = { section: '', key: '', label: '', value: '', sort: '0' }

export function ContentAdmin(): React.JSX.Element {
  const [rows, setRows] = useState<Content[]>([])
  const [drafts, setDrafts] = useState<Record<number, Draft>>({})
  const [loading, setLoading] = useState<boolean>(true)
  const [busy, setBusy] = useState<boolean>(false)
  const [newRow, setNewRow] = useState<NewRow>(NEW_ROW_EMPTY)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogInt>(CONFIRM_CLOSED)

  useEffect(() => {
    async function load(): Promise<void> {
      await reload()
    }
    load()
  }, [])

  //----------------------------------------------------------------------------------------------
  //  reload — refetch every content row and reset the per-row edit drafts
  //----------------------------------------------------------------------------------------------
  async function reload(): Promise<void> {
    setLoading(true)
    const fetched = await fetchContentLive(CALLER)
    const nextDrafts: Record<number, Draft> = {}
    fetched.forEach(function seedDraft(row) {
      nextDrafts[row.cntid] = { label: row.label, value: row.value, sort: String(row.sort) }
    })
    setRows(fetched)
    setDrafts(nextDrafts)
    setLoading(false)
  }

  //----------------------------------------------------------------------------------------------
  //  setDraftField — update one field of one row's edit draft
  //----------------------------------------------------------------------------------------------
  function setDraftField(cntid: number, field: keyof Draft, fieldValue: string): void {
    setDrafts(function apply(prev) {
      const nextDraft = { ...prev[cntid], [field]: fieldValue }
      return { ...prev, [cntid]: nextDraft }
    })
  }

  //----------------------------------------------------------------------------------------------
  //  saveRow — persist a row's draft label / value / sort
  //----------------------------------------------------------------------------------------------
  async function saveRow(row: Content): Promise<void> {
    const draft = drafts[row.cntid]
    if (draft === undefined) {
      return
    }
    setBusy(true)
    await updateContent(CALLER, row.cntid, {
      section: row.section,
      key: row.key,
      label: draft.label,
      value: draft.value,
      sort: toInt(draft.sort)
    })
    await reload()
    setBusy(false)
  }

  //----------------------------------------------------------------------------------------------
  //  removeRow — confirm, then delete a row
  //----------------------------------------------------------------------------------------------
  function removeRow(row: Content): void {
    setConfirmDialog({
      isOpen: true,
      title: 'Delete content row',
      subTitle: `${row.section} / ${row.key}`,
      onConfirm: async function onConfirm(): Promise<void> {
        setBusy(true)
        await deleteContent(CALLER, row.cntid)
        setConfirmDialog(CONFIRM_CLOSED)
        await reload()
        setBusy(false)
      }
    })
  }

  //----------------------------------------------------------------------------------------------
  //  addRow — write the new-row form, then clear it
  //----------------------------------------------------------------------------------------------
  async function addRow(): Promise<void> {
    if (newRow.section.trim() === '' || newRow.key.trim() === '') {
      return
    }
    setBusy(true)
    await writeContent(CALLER, {
      section: newRow.section.trim(),
      key: newRow.key.trim(),
      label: newRow.label,
      value: newRow.value,
      sort: toInt(newRow.sort)
    })
    setNewRow(NEW_ROW_EMPTY)
    await reload()
    setBusy(false)
  }

  if (loading) {
    return <p className='p-4 text-sm text-gray-500'>Loading content…</p>
  }

  const sections = [...new Set(rows.map((row) => row.section))]

  return (
    <div className='space-y-6 p-4'>
      {sections.map(function renderSection(section) {
        const sectionRows = rows.filter((row) => row.section === section)
        return (
          <div key={section}>
            <h3 className='mb-2 font-semibold text-gray-900'>{section}</h3>
            <div className='space-y-2'>
              {sectionRows.map(function renderRow(row) {
                const draft = drafts[row.cntid]
                return (
                  <div
                    key={row.cntid}
                    className='flex flex-wrap items-start gap-2 rounded border border-gray-200 p-2'
                  >
                    <span className='min-w-24 pt-2 font-mono text-xs text-gray-500'>{row.key}</span>
                    <MyInput
                      value={draft?.label ?? ''}
                      placeholder='label'
                      onChange={(e) => setDraftField(row.cntid, 'label', e.target.value)}
                    />
                    <MyInput
                      value={draft?.value ?? ''}
                      placeholder='value'
                      onChange={(e) => setDraftField(row.cntid, 'value', e.target.value)}
                    />
                    <MyInput
                      value={draft?.sort ?? '0'}
                      type='number'
                      overrideClass='w-16 rounded border border-gray-300 px-2 py-1'
                      onChange={(e) => setDraftField(row.cntid, 'sort', e.target.value)}
                    />
                    <MyButton disabled={busy} onClick={() => saveRow(row)}>
                      Save
                    </MyButton>
                    <MyButton disabled={busy} onClick={() => removeRow(row)}>
                      Delete
                    </MyButton>
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      <div className='rounded border border-gray-300 border-dashed p-3'>
        <h3 className='mb-2 font-semibold text-gray-900'>Add row</h3>
        <div className='flex flex-wrap items-center gap-2'>
          <MyInput
            value={newRow.section}
            placeholder='section'
            onChange={(e) => setNewRow({ ...newRow, section: e.target.value })}
          />
          <MyInput
            value={newRow.key}
            placeholder='key'
            onChange={(e) => setNewRow({ ...newRow, key: e.target.value })}
          />
          <MyInput
            value={newRow.label}
            placeholder='label'
            onChange={(e) => setNewRow({ ...newRow, label: e.target.value })}
          />
          <MyInput
            value={newRow.value}
            placeholder='value'
            onChange={(e) => setNewRow({ ...newRow, value: e.target.value })}
          />
          <MyInput
            value={newRow.sort}
            type='number'
            overrideClass='w-16 rounded border border-gray-300 px-2 py-1'
            onChange={(e) => setNewRow({ ...newRow, sort: e.target.value })}
          />
          <MyButton disabled={busy} onClick={addRow}>
            Add
          </MyButton>
        </div>
      </div>

      <MyConfirmDialog confirmDialog={confirmDialog} setConfirmDialog={setConfirmDialog} />
    </div>
  )
}

//----------------------------------------------------------------------------------------------
//  toInt — parse a form string to an integer, defaulting to 0
//----------------------------------------------------------------------------------------------
function toInt(text: string): number {
  const parsed = parseInt(text, 10)
  const safe = Number.isNaN(parsed) ? 0 : parsed
  return safe
}
