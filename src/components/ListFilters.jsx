// The filters above the News and insights and Experience lists. The address keeps them, so a link can open a filtered
// list (for example /experience/?ws=Strategy) and coming back from a page shows the same list.
import React, { useEffect, useState } from 'react';

const PAGE = 20;

// empty: every filter with its empty value. read: tidies what arrives in the address, for example short names.
export function useListFilters(empty, read = (f) => f) {
  const [filters, setFilters] = useState(empty);
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    const u = new URLSearchParams(window.location.search);
    setFilters(read(Object.fromEntries(Object.keys(empty).map((k) => [k, u.get(k) || '']))));
  }, []);

  const change = (next) => {
    const f = { ...filters, ...next };
    setFilters(f);
    setLimit(PAGE);
    const u = new URL(window.location.href);
    Object.keys(empty).forEach((k) => (f[k] ? u.searchParams.set(k, f[k]) : u.searchParams.delete(k)));
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
  };

  return {
    filters, change, limit, showMore: () => setLimit(limit + PAGE),
    active: Object.values(filters).some(Boolean), clear: () => change(empty),
  };
}

export function SearchField({ id, label = 'Search', placeholder, value, onChange }) {
  return (
    <div className="nw-field nw-field-q">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="search" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function SelectField({ id, label, all, value, options, onChange }) {
  return (
    <div className="nw-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
