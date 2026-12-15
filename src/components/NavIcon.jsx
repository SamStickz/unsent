const paths = {
  spaces: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z" /></>,
  feed: <><rect x="4" y="3" width="16" height="18" rx="3" /><path d="M8 8h8M8 12h8M8 16h5" /></>,
  write: <><path d="m16 3 5 5-12 12-6 1 1-6ZM13 6l5 5" /></>,
  keep: <><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" /></>,
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
};

const filled = {
  home: <path d="m12 2 10 8-1.3 1.6L20 11v10h-6v-7h-4v7H4V11l-.7.6L2 10Z" />,
  feed: <><rect x="3" y="2" width="18" height="20" rx="4" /><path d="M7 7h10M7 12h10M7 17h6" fill="none" stroke="var(--surface)" strokeWidth="1.6" /></>,
  write: <><path d="m16 2 6 6-13 13-7 1 1-7Z" /><path d="m13 5 6 6" fill="none" stroke="var(--surface)" strokeWidth="1.5" /></>,
  keep: <path d="M6 2h12a2 2 0 0 1 2 2v18l-8-5-8 5V4a2 2 0 0 1 2-2Z" />,
  profile: <><circle cx="12" cy="7" r="4.5" /><path d="M3 22v-2a9 9 0 0 1 18 0v2Z" /></>,
};

export default function NavIcon({ name }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><g className="nav-icon-outline">{paths[name]}</g><g className="nav-icon-filled" fill="currentColor" stroke="none">{filled[name]}</g></svg>;
}
