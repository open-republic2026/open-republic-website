// The filters above the News and insights and Experience lists, and the page links under them. The address keeps both,
// so a link can open a filtered list or a later page (for example /experience/?ws=Strategy&page=2), and coming back
// from an article or a project shows the same list.
import React, { useEffect, useRef, useState } from 'react';

const PER_PAGE = 10;

// empty: every filter with its empty value. read: tidies what arrives in the address, for example short names.
export function useListFilters(empty, read = (f) => f) {
  const [filters, setFilters] = useState(empty);
  const [page, setPage] = useState(1);
  const listRef = useRef(null);

  useEffect(() => {
    const readAddress = () => {
      const u = new URLSearchParams(window.location.search);
      setFilters(read(Object.fromEntries(Object.keys(empty).map((k) => [k, u.get(k) || '']))));
      setPage(Math.max(1, parseInt(u.get('page'), 10) || 1));
    };
    readAddress();
    // The browser's Back and Forward buttons move between the pages of the list
    window.addEventListener('popstate', readAddress);
    return () => window.removeEventListener('popstate', readAddress);
  }, []);

  const query = (params, f, n) => {
    Object.keys(empty).forEach((k) => (f[k] ? params.set(k, f[k]) : params.delete(k)));
    if (n > 1) params.set('page', n);
    else params.delete('page');
    return params.toString();
  };

  const change = (next) => {
    const f = { ...filters, ...next };
    setFilters(f);
    setPage(1);
    const u = new URL(window.location.href);
    u.search = query(u.searchParams, f, 1);
    window.history.replaceState(window.history.state, '', u);
  };

  const goTo = (n) => {
    setPage(n);
    const u = new URL(window.location.href);
    u.search = query(u.searchParams, filters, n);
    window.history.pushState(null, '', u);
    listRef.current?.scrollIntoView();
    listRef.current?.focus({ preventScroll: true });
  };

  const pageOf = (found) => {
    const pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
    const current = Math.min(page, pages);
    const start = (current - 1) * PER_PAGE;
    return {
      items: found.slice(start, start + PER_PAGE),
      pager: { current, pages, start, total: found.length, goTo, href: (n) => { const q = query(new URLSearchParams(), filters, n); return q ? `?${q}` : './'; } },
    };
  };

  return { filters, change, clear: () => change(empty), active: Object.values(filters).some(Boolean), pageOf, listRef };
}

// "1 to 10 of 76", "Page 1 of 8", Previous and Next, as on the OpenAI Foundation's news page (Toch, 26 December 2026)
export function Pager({ current, pages, start, total, goTo, href }) {
  if (pages < 2) return null;
  const end = Math.min(start + PER_PAGE, total);
  const link = (n, text, label, rel) => (
    <a href={href(n)} rel={rel} aria-label={label} className="nw-link" onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      goTo(n);
    }}>{text}</a>
  );
  return (
    <nav className="nw-pager" aria-label="Pages">
      <p><span>{start + 1 === end ? `${end} of ${total}` : `${start + 1} to ${end} of ${total}`}</span><span>{`Page ${current} of ${pages}`}</span></p>
      <div>
        {current > 1 && link(current - 1, 'Previous', 'Previous page', 'prev')}
        {current < pages && link(current + 1, 'Next', 'Next page', 'next')}
      </div>
    </nav>
  );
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
