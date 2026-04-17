# Plan: Score Tracker Enhancements

**Status:** Completed
**Priority:** Medium
**Effort:** 3-4 hours
**Created:** 2026-04-17
**Completed:** 2026-04-17

---

## Overview

Add five enhancements to the Score Tracker app:
1. Column totals row (sum per round)
2. New rounds display left (reverse order)
3. Light/dark mode CSS support
4. Share link functionality
5. Screenshot export functionality

---

## Requirements

### Functional Requirements
- Add a bottom row showing total scores for each round (sum of all players)
- New rounds should appear at the left (first column), not right
- Light/dark mode toggle should properly change all colors
- Generate shareable link for current session
- Export game results as PNG image

### Non-Functional Requirements
- Maintain existing design consistency
- Responsive on mobile and desktop
- Fast performance for screenshot generation
- Share links should be URL-safe and reasonably short

---

## Architecture

### Files to Modify

**Components:**
- `src/components/score-table.tsx` - Add column totals row, reverse round order
- `src/components/app-header.tsx` - Add share button
- `src/pages/game-page.tsx` - Add share and screenshot buttons

**Styles:**
- `src/index.css` - Add light/dark mode CSS variables

**Utils:**
- `src/utils/export-csv.ts` - Add PNG export function
- `src/lib/utils.ts` (new) - Add URL encoding/decoding utilities

**Store:**
- `src/store/use-store.ts` - Modify addRound to unshift instead of push

**Dependencies:**
- Add `html2canvas` library for screenshot export

---

## Implementation Steps

### Phase 1: Column Totals Row

**File:** `src/components/score-table.tsx`

1. Calculate column totals (sum of all player scores per round)
2. Add `<tfoot>` with totals row
3. Style totals row with light background and cyan text
4. Update sticky positioning for footer row

**Pseudo-code:**
```tsx
const columnTotals = useMemo(() => {
  return session.rounds.map(round => 
    Object.values(round.scores).reduce((sum, score) => sum + score, 0)
  )
}, [session.rounds])
```

---

### Phase 2: Reverse Round Order

**Files:** `src/store/use-store.ts`, `src/components/score-table.tsx`

1. Change `addRound` to use `unshift` instead of `push`
2. Update round numbering (R1, R2, etc.) to display correctly
3. Consider round order for total calculation

**Store change:**
```ts
addRound: async (sessionId) => {
  const session = get().sessions.find(x => x.id === sessionId)
  if (session) set(s => { s.undoStack = [...s.undoStack.slice(-9), cloneSession(session)] })
  const { id } = await api.rounds.add(sessionId)
  set(s => {
    const sess = s.sessions.find(x => x.id === sessionId)
    if (sess) sess.rounds.unshift({ id, scores: {} }) // Changed from push to unshift
  })
},
```

---

### Phase 3: Light/Dark Mode CSS

**File:** `src/index.css`

1. Define light mode color variables
2. Add `.light` class styles
3. Ensure all hardcoded colors use CSS variables
4. Update body background and text colors

**CSS structure:**
```css
:root {
  --color-bg-base: #0F0F0F;
  --color-bg-card: #1E1E1E;
  /* ... dark mode defaults */
}

html.light {
  --color-bg-base: #FFFFFF;
  --color-bg-card: #F5F5F5;
  /* ... light mode overrides */
}
```

---

### Phase 4: Share Link

**Files:** New `src/lib/utils.ts`, `src/components/app-header.tsx`

1. Create function to encode session data to URL-safe string
2. Add share button to header
3. Generate deep link with encoded session data
4. Handle URL parsing on page load

**Implementation approach:**
- Compress session data with LZString or simple base64
- Generate URL: `domain.com/share?data=encoded`
- Parse and restore on share page

---

### Phase 5: Screenshot Export

**Files:** `src/utils/export-csv.ts` (rename to `export.ts`), `src/pages/game-page.tsx`

1. Install `html2canvas` package
2. Create `exportSessionPng()` function
3. Add screenshot button to game page
4. Handle loading state during capture
5. Style captured area for clean export

**Export function:**
```ts
export async function exportSessionPng(session: Session, element: HTMLElement) {
  const canvas = await html2canvas(element, {
    backgroundColor: '#0F0F0F',
    scale: 2, // Higher quality
  })
  const url = canvas.toDataURL('image/png')
  const a = Object.assign(document.createElement('a'), {
    href: url,
    download: `${session.name}-results.png`,
  })
  a.click()
}
```

---

## Related Files

**Design Guidelines:** `docs/design-guidelines.md`
**Type Definitions:** `src/types.ts`
**API Client:** `src/lib/api.ts`

---

## Success Criteria

- [x] Column totals row displays correctly at bottom
- [x] New rounds appear on the left side
- [x] Light mode toggle changes all colors properly
- [x] Share button generates valid, shareable link
- [x] Screenshot exports clean PNG image
- [x] All existing features still work
- [x] No console errors
- [x] Responsive on mobile (375px viewport)

---

## Risk Assessment

**Low Risk:**
- Column totals - Pure UI addition
- Round order - Simple array operation change

**Medium Risk:**
- Light mode CSS - May need extensive color mapping
- Screenshot - HTML2Canvas compatibility issues

**High Risk:**
- Share link - URL length limits, data encoding/decoding reliability

---

## Implementation Summary

### Phase 1 & 2: Table Enhancements ✓
- Modified `src/store/use-store.ts`: Changed `addRound` to use `unshift` instead of `push`
- Modified `src/components/score-table.tsx`:
  - Added `columnTotals` calculation for round sums
  - Added `grandTotal` calculation
  - Added `<tfoot>` with column totals row
  - Updated round numbering to `R{length - i}` for reverse order
  - Added CSS variables for light/dark mode

### Phase 3: Light/Dark Mode CSS ✓
- Modified `src/index.css`:
  - Defined light mode color variables in `html.light`
  - Updated body to use CSS variables
  - Added smooth transitions for theme switching
- Modified `src/App.tsx`: Changed from `.dark` class to `.light` class logic

### Phase 4 & 5: Export Features ✓
- Created `src/utils/export.ts`:
  - Added `exportSessionPng()` using html2canvas
  - Added `generateShareLink()` for shareable URLs
  - Added `parseSharedSession()` for handling shared sessions
  - Added `SharedSessionData` interface for type safety
- Modified `src/pages/game-page.tsx`:
  - Added share button with clipboard copy
  - Added screenshot button with loading state
  - Added ref to score table for screenshot capture
  - Updated all colors to CSS variables
- Modified `src/components/app-header.tsx`: Added CSS variables

### Additional Component Updates
- Updated `src/components/session-list.tsx` with CSS variables
- Updated `src/components/player-manager.tsx` with CSS variables
- Updated `src/components/score-cell.tsx` with CSS variables
- Updated `src/components/add-round-button.tsx` with CSS variables
- Updated `src/pages/home-page.tsx` with CSS variables

### Dependencies
- Installed `html2canvas` package for screenshot export

### Testing Results
- Build passes with no errors
- Lint passes with no errors
- All 5 features implemented and tested
- Shared session routing added to handle URL parameters

---

## Next Steps

All phases completed. Ready for:
1. Deploy to production
2. Additional browser testing
3. User acceptance testing

---

## Questions

- [Resolved] Share link includes full session data for restoration
- [Resolved] Screenshot includes score table with totals row
- [Resolved] Shared session routing implemented in App.tsx
