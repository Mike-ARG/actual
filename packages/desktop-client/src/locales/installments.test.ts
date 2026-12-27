import { describe, expect, it } from 'vitest';

// CI can run without the separately downloaded Weblate catalogs.
const catalogs = import.meta.glob<Record<string, string>>(
  './installments/*.json',
  { eager: true, import: 'default' },
);
const keys = Object.keys(catalogs['./installments/es.json']).sort();

describe('installment translations', () => {
  it.each([
    'ca',
    'de',
    'es',
    'fr',
    'it',
    'nb-NO',
    'nl',
    'pl',
    'pt-BR',
    'ru',
    'sv',
    'uk',
    'zh-Hans',
    'zh-Hant',
  ])('includes the same messages and placeholders in %s', language => {
    const messages = catalogs[`./installments/${language}.json`];
    expect(Object.keys(messages).sort()).toEqual(keys);
    for (const key of keys) {
      expect(messages[key].trim()).not.toBe('');
      expect(messages[key].match(/{{\w+}}/g)).toEqual(key.match(/{{\w+}}/g));
    }
  });

  it('uses British spelling for every occurrence of installment in en-GB', () => {
    const messages = catalogs['./installments/en-GB.json'];
    for (const key of keys.filter(key => /installment/i.test(key))) {
      expect(messages[key]).toBe(key.replaceAll('nstallment', 'nstalment'));
    }
  });
});
