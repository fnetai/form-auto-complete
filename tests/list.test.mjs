// Run with: frun test   (after fnode build)
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { React, lib, draw, act } from './env.mjs';

const Form = lib.default;
const h = React.createElement;

const q = (selector) => document.querySelector(selector);
const shown = () => [...document.querySelectorAll('[role="option"]')].map(element => element.textContent);
const option = (text) => [...document.querySelectorAll('[role="option"]')].find(element => element.textContent === text);
const field = () => q('input.asya-field');
const click = (element) => act(async () => { element.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
const key = (name) => act(async () => { field().dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true })); });
const type = (text) => act(async () => {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(field(), text);
  field().dispatchEvent(new window.Event('input', { bubbles: true }));
});
const ok = () => click(q('.asya-button'));

const countries = ['Austria', 'Belgium', 'Germany', 'Greece', 'Netherlands', 'Norway', 'Türkiye', { value: 'uk', label: 'United Kingdom' }];

async function show(input, more = {}) {
  const answers = [];
  const screen = await draw(h(Form, { title: 'Where do you live?', input, actionAnswer: (value) => answers.push(value), ...more }));
  return { answers, screen };
}

test('typing finds: the options that start with it first, then those that hold it', async () => {
  const { answers, screen } = await show({ options: countries, placeholder: 'Type to search' });

  assert.equal(field().getAttribute('role'), 'combobox');
  assert.equal(q('[role="listbox"]'), null, 'the list is not shown before the field is used');

  await type('g');
  assert.deepEqual(shown(), ['Germany', 'Greece', 'Belgium', 'United Kingdom']);
  assert.equal(field().getAttribute('aria-expanded'), 'true');

  await click(option('Germany'));
  assert.equal(field().value, 'Germany');
  assert.equal(q('[role="listbox"]'), null, 'picking closes the list');

  await ok();
  assert.deepEqual(answers, ['Germany']);
  await screen.remove();
});

test('the answer is the value of the option, not its words', async () => {
  const { answers, screen } = await show({ options: countries });
  await type('united');
  await click(option('United Kingdom'));
  await ok();
  assert.deepEqual(answers, ['uk']);
  await screen.remove();
});

test('the keyboard: arrows mark, Enter picks the marked one, the next Enter sends', async () => {
  const { answers, screen } = await show({ options: countries });
  await type('n');
  assert.deepEqual(shown().slice(0, 2), ['Netherlands', 'Norway']);

  await key('ArrowDown');
  assert.equal(option('Norway').getAttribute('aria-pressed'), 'true');
  await key('Enter');
  assert.equal(field().value, 'Norway');
  assert.deepEqual(answers, [], 'the first Enter picked');

  // The frame hears Enter from the field once the list is closed.
  await act(async () => { field().dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
  assert.deepEqual(answers, ['Norway']);
  await screen.remove();
});

test('typed and not picked: it cannot go, and the form says why', async () => {
  const { answers, screen } = await show({ options: countries });
  await type('Atlantis');
  assert.deepEqual(shown(), []);
  assert.ok(document.body.textContent.includes('Nothing matches.'));

  await ok();
  assert.equal(q('.asya-message').textContent, 'Please pick one from the list.');
  assert.deepEqual(answers, []);
  await screen.remove();
});

test('freeSolo: what was typed is an answer when it is not in the list', async () => {
  const { answers, screen } = await show({ options: countries, freeSolo: true });
  await type(' Atlantis ');
  await ok();
  assert.deepEqual(answers, ['Atlantis']);
  await screen.remove();
});

test('required, and the value to start with', async () => {
  let { answers, screen } = await show({ options: countries, required: true });
  await ok();
  assert.equal(q('.asya-message').textContent, 'Please fill this in.');
  await screen.remove();

  ({ answers, screen } = await show({ options: countries, value: 'uk' }));
  assert.equal(field().value, 'United Kingdom');
  await ok();
  assert.deepEqual(answers, ['uk']);
  await screen.remove();
});

test('limit: so many at once, and how many more there are', async () => {
  const years = Array.from({ length: 30 }, (_, index) => String(1990 + index));
  const { screen } = await show({ options: years, limit: 5 });
  await act(async () => { field().dispatchEvent(new window.FocusEvent('focusin', { bubbles: true })); });
  assert.equal(shown().length, 5);
  assert.ok(document.body.textContent.includes('+ 25'));

  await type('201');
  assert.deepEqual(shown(), ['2010', '2011', '2012', '2013', '2014']);
  await screen.remove();
});

test('a flow loads the options as one types: input.input.onChange and f::setOptions', async () => {
  const form = {};
  const typed = [];
  const { answers, screen } = await show({ options: [], input: { onChange: (change) => typed.push(change.value) } }, { form });

  await type('am');
  assert.deepEqual(typed, ['am']);
  await act(async () => { form.setOptions(['Amsterdam', 'Amersfoort']); });
  assert.deepEqual(shown(), ['Amsterdam', 'Amersfoort']);

  await act(async () => { form.setValue('Amersfoort'); });
  assert.equal(field().value, 'Amersfoort');
  await ok();
  assert.deepEqual(answers, ['Amersfoort']);
  await screen.remove();
});

test('without actionAnswer sending says the step is done; onChange hears a pick', async () => {
  const calls = [];
  const heard = [];
  const screen = await draw(h(Form, { title: 'Q', input: { options: countries, onChange: (change) => heard.push(change.value) }, actionClick: () => calls.push('done') }));
  await type('gree');
  await click(option('Greece'));
  await ok();
  assert.deepEqual(heard, ['Greece']);
  assert.deepEqual(calls, ['done']);
  await screen.remove();
});
