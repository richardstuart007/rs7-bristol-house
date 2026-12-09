//==============================================================================================
//  constants — project-wide tunable values for the Bristol House guest guide.
//==============================================================================================

//
//  Public URL the guide is deployed to; used to build the printable QR code.
//  Placeholder until hosting / domain is decided.
//
export const GUEST_GUIDE_SITE_URL = 'https://bristol-house.example.com'

//
//  Marker style for a plan item, chosen by its kind name (tknd_kind.knd_name).
//  Any kind not listed here falls back to KIND_MARKER_STYLE_DEFAULT.
//
export const KIND_MARKER_STYLE: Record<string, { colour: string; glyph: string }> = {
  Appliance: { colour: '#2563eb', glyph: '⚙' },
  Furniture: { colour: '#7c3aed', glyph: '▭' },
  Fixture: { colour: '#dc2626', glyph: '▲' },
  Sanitary: { colour: '#0891b2', glyph: '≈' },
  Supply: { colour: '#16a34a', glyph: '●' },
  Other: { colour: '#6b7280', glyph: '•' }
}

export const KIND_MARKER_STYLE_DEFAULT = { colour: '#6b7280', glyph: '•' }
