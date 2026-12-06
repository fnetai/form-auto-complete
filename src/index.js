import React from "react";
import Layout from "@fnet/react-layout-asya";

/**
 * A question that is answered by picking from a long list: a country, a year, a city.
 *
 * It is the frame (@fnet/react-layout-asya) with a field in it, and under the field the
 * options that match what was typed. A list too long to read is found by typing a few
 * letters of what one is looking for. What is about the list is under `input`:
 *
 *   options      the list: a text each, or { value, label }
 *   value        the value of the option that is picked to start with
 *   placeholder  the words shown while the field is empty
 *   required     true: nothing picked cannot be sent
 *   freeSolo     true: what was typed is an answer too, when it is not in the list
 *   limit        how many matches are shown at once (8 unless given)
 *   labels       { none }: the words when nothing matches
 *   messages     the words to say, for another language
 *
 * The answer is the value of the option that was picked.
 */

const LABELS = { none: 'Nothing matches.' };
const MESSAGES = { pick: 'Please pick one from the list.' };

// Typed, and not an option: an answer that cannot go.
const NOT_PICKED = Symbol('not picked');

const optionOf = (option) => (option !== null && typeof option === 'object'
  ? { value: Object.hasOwn(option, 'value') ? option.value : (option.key ?? option.id ?? option.label ?? option.title), label: String(option.label ?? option.title ?? option.value) }
  : { value: option, label: String(option) });

export default (props) => {
  const input = props.input || {};
  const form = props.form;
  const labels = { ...LABELS, ...input.labels };

  const [options, setOptions] = React.useState(() => (Array.isArray(input.options) ? input.options : []).map(optionOf));

  const atStart = options.find(option => Object.is(option.value, input.value));
  const [picked, setPicked] = React.useState(atStart);
  const [text, setText] = React.useState(atStart ? atStart.label : (input.freeSolo === true && typeof input.value === 'string' ? input.value : ''));
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);

  const id = React.useId();
  const limit = Number(input.limit) > 0 ? Number(input.limit) : 8;

  // The options that match what was typed: those that start with it first, then those that
  // hold it. With a picked option in the field, the whole list.
  const matches = React.useMemo(() => {
    const typed = picked ? '' : text.trim().toLowerCase();
    if (typed === '') return options;
    const starts = options.filter(option => option.label.toLowerCase().startsWith(typed));
    const holds = options.filter(option => !option.label.toLowerCase().startsWith(typed) && option.label.toLowerCase().includes(typed));
    return [...starts, ...holds];
  }, [options, text, picked]);

  const shown = matches.slice(0, limit);

  // What a flow can do to a form that is on the screen (f::setOptions, f::setValue, f::setInputValue).
  React.useEffect(() => {
    if (!form) return;
    form.setOptions = (next) => setOptions((Array.isArray(next) ? next : []).map(optionOf));
    form.setInputValue = (next) => { setText(next === undefined || next === null ? '' : String(next)); setPicked(undefined); };
    form.setValue = (next) => setOptions((current) => {
      const option = current.find(one => Object.is(one.value, next));
      setPicked(option);
      setText(option ? option.label : '');
      return current;
    });
  }, [form]);

  const answer = picked ? picked.value : (text.trim() === '' ? undefined : (input.freeSolo === true ? text.trim() : NOT_PICKED));

  const pick = (option) => {
    setPicked(option);
    setText(option.label);
    setOpen(false);
    input.onChange?.({ value: option.value });
  };

  const onType = (event) => {
    setText(event.target.value);
    setPicked(undefined);
    setOpen(true);
    setActive(0);
    // The way the earlier releases told of typing, for a flow that loads the options as one types.
    input.input?.onChange?.({ value: event.target.value });
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) return setOpen(true);
      if (shown.length > 0) setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length);
      return;
    }

    // Enter on an open list picks the option that is marked; Enter on a closed one sends.
    if (event.key === 'Enter' && open && shown[active] && !Object.is(shown[active], picked)) {
      event.preventDefault();
      pick(shown[active]);
      return;
    }

    if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  };

  const send = (value) => {
    if (typeof props.actionAnswer === 'function') props.actionAnswer(value);
    else props.actionClick?.();
  };

  return (
    <Layout
      {...props}
      answer={{
        value: answer,
        required: input.required === true,
        validate: (value) => (value === NOT_PICKED ? (input.messages?.pick || MESSAGES.pick) : true),
        messages: input.messages,
        hint: input.hint
      }}
      actionAnswer={send}
    >
      <input
        className="asya-field"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && shown[active] ? `${id}-${active}` : undefined}
        autoComplete="off"
        placeholder={input.placeholder}
        disabled={input.disabled === true}
        value={text}
        onChange={onType}
        onKeyDown={onKeyDown}
        onFocus={() => setOpen(true)}
      />

      {open && (
        <div id={`${id}-list`} role="listbox" className="asya-options" style={{ marginTop: '0.75rem' }}>
          {shown.map((option, index) => (
            <div
              key={index}
              id={`${id}-${index}`}
              data-option=""
              role="option"
              className="asya-option"
              aria-selected={Object.is(option, picked)}
              // The marked option is drawn as the picked one: it is the one Enter takes.
              aria-pressed={index === active}
              // Before the field loses the focus: the click is the pick, not a way out of the field.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(option)}
            >
              {option.label}
            </div>
          ))}

          {shown.length === 0 && <p className="asya-label" style={{ margin: 0, fontWeight: 400 }}>{labels.none}</p>}

          {matches.length > shown.length && (
            <p className="asya-label" style={{ margin: 0, fontWeight: 400 }}>+ {matches.length - shown.length}</p>
          )}
        </div>
      )}
    </Layout>
  );
};
