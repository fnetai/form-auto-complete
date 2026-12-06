# @fnet/form-auto-complete

The Flownet form for a question that is answered by picking from a long list: a country, a
year, a city. A field, and under it the options that match what was typed.

```yaml
- country:
    form: npm:@fnet/form-auto-complete
    props:
      title: Where do you live?
      input:
        options: [Germany, Netherlands, { value: uk, label: United Kingdom }]
        placeholder: Type to search
        required: true
    result: country          # 'Germany', or 'uk'
```

- The options that start with what was typed come first, then those that hold it.
- A few letters, Enter to pick, Enter to send. Arrows mark, Escape closes.
- Typed and not picked cannot be sent, unless `freeSolo: true`.
- A flow can load the options as one types (`input.input.onChange`, `f::setOptions`).

For a short list that should all be seen, use `@fnet/form-choice`.

The reference:
[.justai/expert/reference/form-auto-complete.md](https://github.com/fnetai/form-auto-complete/blob/main/.justai/expert/reference/form-auto-complete.md).
