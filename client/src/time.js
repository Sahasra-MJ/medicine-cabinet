// "just now", "25 min ago", "3h ago", "2 days ago"
export function ago(date, now = Date.now()) {
  const min = Math.max(0, Math.round((now - new Date(date).getTime()) / 60000));
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d} ${d === 1 ? 'day' : 'days'} ago`;
}
