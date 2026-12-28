import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const script = readFileSync(new URL('../docs/assets/javascripts/language.js', import.meta.url), 'utf8');
const alternates = [
  { hreflang: 'en', href: 'https://example.test/guide/' },
  { hreflang: 'es', href: 'https://example.test/es/guide/' },
];

function visit({ lang = 'en', languages = ['en-US'], stored = null, storage = true, canonical = true } = {}) {
  const listeners = {};
  const state = { stored, target: null };
  const blocked = () => {
    if (!storage) throw new Error('Storage is disabled');
  };
  runInNewContext(script, {
    document: {
      documentElement: { lang },
      addEventListener: (type, listener) => {
        listeners[type] = listener;
      },
      querySelector: () => (canonical ? {} : null),
      querySelectorAll: () => alternates,
    },
    localStorage: {
      getItem: () => {
        blocked();
        return state.stored;
      },
      setItem: (key, value) => {
        blocked();
        state.stored = value;
      },
    },
    location: {
      search: '?from=link',
      hash: '#next',
      replace: (address) => {
        state.target = address;
      },
    },
    navigator: { languages },
  });
  const press = (type, button) => listeners[type]({ type, button, target: { closest: () => alternates[1] } });
  return { state, press };
}

const spanish = 'https://example.test/es/guide/?from=link#next';

test('sends a reader to the Spanish page only when Spanish is wanted', () => {
  assert.equal(visit({ languages: ['es-ES'] }).state.target, spanish);
  assert.equal(visit({ languages: ['fr-FR', 'ES'] }).state.target, spanish);
  assert.equal(visit({ stored: 'es' }).state.target, spanish);
  assert.equal(visit({ languages: ['en-US', 'es'] }).state.target, null);
  assert.equal(visit({ languages: ['fr-FR'] }).state.target, null);
  assert.equal(visit({ languages: ['es'], stored: 'en' }).state.target, null);
  assert.equal(visit({ languages: ['es'], stored: 'fr' }).state.target, spanish);
});

test('never leaves a Spanish page or the error page', () => {
  assert.equal(visit({ lang: 'es', stored: 'en' }).state.target, null);
  assert.equal(visit({ languages: ['es'], canonical: false }).state.target, null);
});

test('stores the language picked with a click or a middle click', () => {
  for (const [type, button, expected] of [['click', 0, 'es'], ['auxclick', 1, 'es'], ['auxclick', 2, null]]) {
    const { state, press } = visit();
    press(type, button);
    assert.equal(state.stored, expected);
  }
});

test('stays on the page without storage', () => {
  const { state, press } = visit({ languages: ['es'], storage: false });
  assert.equal(state.target, null);
  assert.doesNotThrow(() => press('click', 0));
});
