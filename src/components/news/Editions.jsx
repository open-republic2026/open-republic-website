// A newsletter's earlier editions, ten to a page, on the newsletter's own page
import React from 'react';
import NewsRows from './NewsRows.jsx';
import { useListFilters, Pager } from '../ListFilters.jsx';

const NO_FILTERS = {};

export default function Editions({ items = [] }) {
  const { pageOf, listRef } = useListFilters(NO_FILTERS);
  const page = pageOf(items);
  return (
    <div ref={listRef} tabIndex={-1} className="nw-list">
      <NewsRows items={page.items} headingLevel={3} />
      <Pager {...page.pager} />
    </div>
  );
}
