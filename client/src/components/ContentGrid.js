import React from 'react';
import ContentCard from './ContentCard';

export default function ContentGrid({ items }) {
  if (!items || items.length === 0) {
    return (
      <div className="no-platform-data">
        No trending content found for this platform/niche combination.
        Try selecting a different niche or platform.
      </div>
    );
  }

  return (
    <div className="content-grid">
      {items.map((item, idx) => (
        <ContentCard key={`${item.platform}-${item.id}-${idx}`} item={item} />
      ))}
    </div>
  );
}
