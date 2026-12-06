---
tags:
  - form-auto-complete
  - flownet
  - index
  - form
  - ux

summary: |
  The index for `@fnet/form-auto-complete` (repo `fnetai/form-auto-complete`): the Flownet form
  for a question answered by picking from a long list, found by typing. It names the reference
  document, the tests and the demo page.

queries:
  # Questions
  - "What is the fnetai/form-auto-complete repo?"
  - "Where is the documentation of @fnet/form-auto-complete?"
  - "Which version of @fnet/form-auto-complete do these documents describe?"

  # Noun/keyword phrases
  - "Index of @fnet/form-auto-complete documents"
  - "fnetai/form-auto-complete documents"

  # Imperative/task forms
  - "Find the document for a dropdown or a searchable list in a form"
---

# `@fnet/form-auto-complete`

The Flownet form for a question that is answered by picking from a long list (a country, a
year, a city): a field, and under it the options that match what was typed. It is the frame
of a screen (`@fnet/react-layout-asya`) with that field in it.

The documents describe `@fnet/form-auto-complete` 0.2.20, on `@fnet/react-layout-asya` 0.2.3,
built with the Flownet CLI after 1.28.0.

## Documents

| Document | Holds |
| --- | --- |
| `expert/reference/form-auto-complete.md` | the reference: the step in a flow and its result, every key of `input`, how typing finds, the keyboard, loading the options from a flow, what changed from 0.2.19, limits, symptoms |

## Sources

| Folder | Holds |
| --- | --- |
| `src/` | `index.js`: the form |
| `tests/` | `list.test.mjs`: typing and picking in a DOM |
| `app/` | a demo page with three lists |
