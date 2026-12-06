---
tags:
  - form-auto-complete
  - form
  - question
  - dropdown
  - list
  - search
  - ux
  - typeform
  - flownet
  - reference

summary: |
  The reference for `@fnet/form-auto-complete`: the Flownet form for a question that is
  answered by picking from a long list (a country, a year, a city), found by typing a few
  letters. The document covers the step in a flow and its result, every key of `input`, how
  typing finds, the keyboard, loading the options from a flow as one types, what changed from
  0.2.19, the limits and the symptoms.

queries:
  # Questions
  - "How do I ask the user to pick from a long list in a flow?"
  - "What is @fnet/form-auto-complete?"
  - "How do I make a dropdown in a Flownet form?"
  - "How do I ask for a country in a form?"
  - "How do I let the user type an answer that is not in the list?"
  - "How do I load the options of a list while the user types?"
  - "How do I get the value of the picked option and not its label?"
  - "Which Typeform question type is the auto-complete form?"

  # Noun/keyword phrases
  - "@fnet/form-auto-complete"
  - "form: npm:@fnet/form-auto-complete"
  - "dropdown question"
  - "searchable list"
  - "combobox"
  - "input options value label"
  - "freeSolo"
  - "f::setOptions"

  # Imperative/task forms
  - "Ask for one of many options"
  - "Search a list by typing"
  - "Fill the options of a form from a step"

  # Symptoms
  - "Please pick one from the list."
  - "Nothing matches."
  - "the list shows only eight options"
  - "Enter picks the option and does not send"
---

# `@fnet/form-auto-complete`

The reference for `@fnet/form-auto-complete` 0.2.20, on `@fnet/react-layout-asya` 0.2.3,
built with the Flownet CLI after 1.28.0 and run with React 18.3. Each statement is a test in
`tests/list.test.mjs`, which types and picks in a DOM.

## What it is for

A list of three options is read. A list of two hundred is searched. This form is for the
second: a field, and under it the options that match what was typed. A few letters find
the one that is looked for.

It is the frame of a screen (`@fnet/react-layout-asya`) with that field in it. For a short
list that should all be seen, use `@fnet/form-choice`.

## In a flow

```yaml
main:
  steps:
    - country:
        form: npm:@fnet/form-auto-complete
        props:
          title: Where do you live?
          input:
            options:
              - Germany
              - Netherlands
              - value: uk
                label: United Kingdom
            placeholder: Type to search
            required: true
        result: country                # 'Germany', or 'uk'
```

The person types, picks an option, then sends with the button or with Enter. The answer is
the value of the option, as the result of the step (`result:`, from the Flownet CLI after
1.28.0).

## `input`

| Key | Is |
| --- | --- |
| `options` | the list. Each is a text, or `{ value, label }` |
| `value` | the value of the option that is picked to start with |
| `placeholder` | the words shown while the field is empty |
| `required` | `true`: nothing picked cannot be sent |
| `freeSolo` | `true`: what was typed is an answer too, when it is not in the list |
| `limit` | how many matches are shown at once: 8 unless given. Under them it says how many more there are |
| `labels` | `{ none }`: the words when nothing matches (`Nothing matches.`) |
| `messages` | the words to say: `required`, `pick` |
| `disabled` | the field cannot be changed |
| `hint` | the words beside the button, or `false` for none |

An option written as a text is its own value. As an object, `value` is what the flow gets
and `label` what the person reads and searches.

## How typing finds

- The options whose words **start with** what was typed come first, then those that **hold**
  it. Capitals do not matter. With `g`: Germany, Greece, then Belgium, United Kingdom.
- The list opens when the field is used and closes when an option is picked.
- **Typed, and not picked**: it cannot be sent, and the form says `Please pick one from the
  list.` With `freeSolo: true` what was typed is the answer.
- An empty field is no answer; whether that may be sent is what `required` says.

## The keyboard

| Key | Does |
| --- | --- |
| letters | search |
| Arrow down, up | open the list; mark the next or the one before, going round |
| Enter | on an open list, picks the marked option. On a closed one, sends |
| Escape | closes the list |

So a list is answered with: a few letters, Enter to pick, Enter to send. For a screen
reader the field is a `combobox` that controls a `listbox`.

## Loading the options from a flow

A list too long to send to the page is loaded as the person types. The form tells the flow
what was typed, and the flow gives it the options:

```yaml
- city:
    form: npm:@fnet/form-auto-complete
    props:
      title: Which city?
      input:
        input:
          m::onChange:
            steps:
              - find:
                  call: find-cities
                  args: e::args[0].value
                  result: found
              - show:
                  call: use:f::setOptions
                  args: v::found
    result: city
```

`input.input.onChange` gets `{ value }` on every change of the text. `f::setOptions` puts a
new list under the field; `f::setValue` picks an option by its value; `f::setInputValue`
sets the text. (The example is written from the functions the form gives and takes; it was
not run as a flow.)

## What changed from 0.2.19

0.2.19 was the Material UI autocomplete in the frame of 0.1.

| | 0.2.19 | 0.2.20 |
| --- | --- | --- |
| the control | Material UI `Autocomplete`, the list in a popup | a field of the frame, the list under it in the page |
| the answer | through `input.onChange` | the result of the step; `input.onChange({ value })` is still called |
| what `onChange` gets | the option | the value of the option |
| typed and not picked | sent as nothing | refused with a reason |
| new | | `limit`, `labels`, `messages`, `required` that holds |

Still read: `options`, `value`, `placeholder`, `required`, `freeSolo`, `disabled`,
`input.onChange`, `input.input.onChange`; `form.setOptions`, `setValue`, `setInputValue`.

No longer read: `multiple` and `limitTags` (several of a list is `@fnet/form-choice`),
and the functions that were passed through to Material UI (`getOptionLabel`,
`getOptionKey`, `isOptionEqualToValue`, `filterOptions`, `groupBy`, `getOptionDisabled`,
`loading`, `size`, `readOnly`, `disablePortal`). An option with `key` or `id` and `title` is
still read as `{ value, label }`.

## Limits

- **One answer.** Several of a list is `@fnet/form-choice` with `multiple`.
- **Matching is by the words of the label**, starting with or holding what was typed. It
  does not forgive a wrong letter.
- **The list is in the page**, not over it: on a short screen the page scrolls.
- Not measured: a real phone, a screen reader.

## Symptoms

| Symptom | Cause | Do |
| --- | --- | --- |
| `Please pick one from the list.` | something was typed and no option picked | pick one; or `freeSolo: true` |
| `Nothing matches.` | no label starts with or holds what was typed | type less; check the options |
| only eight options are shown | `limit` | type more, or raise `limit` |
| Enter picks and does not send | the list was open: the first Enter picks the marked option | Enter again |
| the result is the label and a code was wanted | the option is a text | write it as `{ value, label }` |

## Looking at it

| Command | Does |
| --- | --- |
| `fnode build`, then `frun test` | `tests/list.test.mjs` on the built package |
| `frun look` | serves the demo page; `?show=country`, `year`, `free` |
