// The options for a country dropdown: a prompt, then every country in src/lib/country-list.js. Put
// data-sort-options on the <select> so that public/i18n/translate.js puts the list back in alphabetical order
// once the names are in French or Portuguese.
import React from 'react';
import { COUNTRY_LIST } from '../lib/country-list.js';

export default function CountryOptions({ prompt = 'Choose a country' }) {
  return (
    <>
      <option value="">{prompt}</option>
      {COUNTRY_LIST.map(([code, name]) => <option key={code} value={name}>{name}</option>)}
    </>
  );
}
