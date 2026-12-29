# Selection Ledger Atelier

![Original twelve-swatch catalogue](site/art/cover.svg)

A fictional editorial material collection and real native checkbox selection study. See [the site](https://brajesh31-dev.github.io/selection-ledger-atelier/) when hosted verification and deployment are complete. There are no real goods, orders, files, accounts, users, or uploaded data.

## Contents

- [The collection](#the-collection)
- [Scope and selection](#scope-and-selection)
- [Mixed state](#mixed-state)
- [Transaction model](#transaction-model)
- [Run and verify](#run-and-verify)
- [Design, accessibility, privacy](#design-accessibility-privacy)
- [Provenance and project documents](#provenance-and-project-documents)

## The collection

An original editorial cover, family specimen archive, interactive selection bench, and method notes form four canonical pages. A separate custom 404 completes the website. The studio uses paper, ink-black, ochre and dusky teal with original local SVG plates. The specimen names and categories are invented here.

| Family | Warm | Cool |
|---|---|---|
| Paper | Ochre, Clay | Lagoon, Frost (disabled) |
| Cloth | Sienna, Rust (disabled) | Petrol, Moss |
| Glaze | Amber, Rose | Indigo, Slate (disabled) |

Twelve entries are displayed, nine can be selected. Disabled entries remain visibly identifiable when their filters match. Initially only Ochre is selected. These choices are not stock quantities or availability.

## Scope and selection

The family and temperature filters define visibility. Selection is an independent global bit mask; filters do not write the mask. Visible enabled members form a scope, excluding the three disabled specimens. The native group checkbox represents only the visible enabled members of its family. The global Select all visible checkbox represents the union of visible enabled members, not the hidden board. An individual checkbox changes only that entry.

Clear visible removes selected entries inside the current visible enabled scope. Hidden selected entries remain selected. Clear all removes all selections including hidden ones. Both clear commands have explicit labels and become disabled if their respective scope contains no checked entries. The receipt always shows visible selected/eligible, total selected/all eligible, hidden selected, and stable ordered names.

Example: select the paper group, then filter to cloth/warm. Ochre, Lagoon and Clay stay selected but are hidden. Rust is visible but disabled, Sienna is visible and eligible; Select all visible adds only Sienna. Clear visible removes only Sienna. Undo restores it while keeping cloth/warm filters. Switch family to All while retaining warm, and three of the five visible enabled specimens are selected. Select all visible adds Amber and Rose without clearing hidden Lagoon. There are now six total selections, one hidden.

## Mixed state

The checkbox state is derived from the selected count within its eligible scope. Zero chosen means unchecked. If all eligible entries are selected and there is at least one eligible entry, it is checked. An intermediate count means mixed, represented by the browser-native indeterminate property. A zero-eligible scope is disabled. A native action on a mixed scope selects all its eligible members. No third-state memory is implemented.

The pure model exports swatches, groups, tones, initial mask, enabled mask, validity, visible filter, scope, count, summary, and update. Masks are integer subsets of the nine enabled entries. Disabled bits and values outside the twelve-bit board are rejected. The actual board renders each entry as a native checkbox with a label and a color chip. The global ledger SVG shows all twelve swatches independent of visibility, selected swatches with a thick outline and disabled with a slash. The adjacent ordered name receipt provides equivalent selection information without depending on color.

## Transaction model

```mermaid
flowchart TD
  Initial[Initial Ochre selection] --> View[Choose group and tone filters]
  View --> Scope[Derive visible enabled scope]
  Scope --> Edit[Native checkbox or explicit clear]
  Edit -->|Changed| History[Record previous mask]
  Edit -->|Unchanged| View
  History --> Render[Render selections and receipts]
  Render --> View
  Render --> Undo[Restore preceding mask keep filters]
  Undo --> View
  Render --> Reset[Restore initial mask and all filters clear history]
```

Every changed selection action records exactly one previous mask. Filters do not enter history. Undo restores the previous mask and leaves current filters untouched. Reset restores initial mask, all filters and empty history. No change is sent to a server or saved after refresh. The model is finite and deterministic.

## Run and verify

The static source has no runtime dependencies. A current Node runtime can run the model tests:

```sh
npm test
```

Serve site/ over a local static HTTP server for module loading. The pinned GitHub Actions workflow uses an existing Chromium binary and a pinned Playwright development fixture; it serves the real project subpath and visits the home navigation link before interacting.

Independent model verification exhausts all 4,096 twelve-bit masks for validity, every 512 eligible selection mask, all four family filters and three temperature filters, and four scopes (global and each family). This yields 24,576 groups of exact scope/summary/select/clear comparisons plus validity and domain checks. The independent oracle uses explicit lists, arithmetic and Set operations rather than copying bitwise state logic.

Eight browser journeys cross 1,280/768/390/320 viewport widths with both motion settings, testing native keyboard Space, touch, mixed/checked/disabled properties, filtered visibility, hidden selection preservation, clear scopes, exact SVG geometry and strokes, ordered names, undo and reset, request locality, all canonical pages, 404 and strict overflow. Pages deploy depends on verified tests. CodeQL analyzes JS/TS and Actions with full JavaScript extraction enabled. Actual hosted outcomes are recorded separately, not presumed.

## Design, accessibility, privacy

Native labels, group legends, filter labels and real checkbox input fields preserve browser keyboard behavior. Focus outlines are visible. Mixed state uses the native indeterminate flag and numerical receipt. Disabled entries are labelled disabled, rather than only dimmed. Hidden rows and groups use the hidden attribute. There is no automatic motion or audio.

No personal information, uploads, real allocation, commerce, account, external runtime, storage, tracking or submission endpoint. Ordinary static hosting request logs may exist. Selection remains only in current tab memory.

## Provenance and project documents

- [W3C WAI Checkbox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) primary conceptual guidance: checked, unchecked, mixed state and Space-key operation. This is an independently authored native input example.
- [Framer Halden listing](https://www.framer.com/marketplace/templates/halden/) broad editorial hierarchy only. No template code, asset, text, font or layout copied. No affiliation.

[Model](docs/MODEL.md) · [Design](docs/DESIGN.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md)
