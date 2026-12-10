# Focus After Delete

A small React + TypeScript lab for testing keyboard focus after deleting the item that opened a modal. No backend or account is required. All project rows are fictional.

## Run locally

Requires Node.js 22.12+ (or a supported newer release).

```sh
npm ci
npm run dev
```

Navigate to a row’s Delete button with Tab and press Enter. Cancel or Escape returns to that row. Confirming moves focus to the next visible row’s **Details** button, the preceding row if the deleted row was last, or the empty-state heading if no rows remain. Reverse row order to test the visual ordering policy, or enable **Compare without focus recovery** to see how the browser behaves when it has no surviving opener to restore.

## Test a production build

```sh
npx playwright install chromium
npm run build
npm test
```

To use an existing local Chromium instead, set `CHROMIUM_PATH` to its executable. Test coverage includes Cancel, Escape, middle and last row deletion, empty state, reordered rows, behavior without recovery, and a 320px viewport. Screen readers, physical mobile devices, and browsers other than Chromium are not covered by this suite.

## Implementation notes

The demo captures the neighboring row’s stable ID in current display order, then resolves the committed DOM element by that ID in a layout effect. The native modal closes before programmatic focus is moved, so the background is no longer inert. Real applications with virtualized rows should render or scroll to the destination before focusing it and define a fallback when a target is unmounted.

References: [WAI-ARIA APG modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).
