const shapes = {
  home: <><path d="M5 13v13q0 2 2 2h18q2 0 2-2V13L16 4z" /><path d="M3 15 15 4q1-1 2 0l12 11" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" /><path fill="white" d="M13 28v-7a3 3 0 0 1 6 0v7z" /></>,
  book: <><path d="M2 7q0-2 2-2 7 0 11 3v20q-4-3-11-3-2 0-2-2zm28 0q0-2-2-2-7 0-11 3v20q4-3 11-3 2 0 2-2z" /><path d="M21 5v10l2.5-2 2.5 2V4z" fill="#ffb529" /></>,
  blocks: <><rect x="9" y="1" width="14" height="13" rx="3" /><rect x="1" y="16" width="14" height="13" rx="3" /><rect x="17" y="16" width="14" height="13" rx="3" /><path d="M16 5v5M5 21q0 3 6 0m10 2q4 2 6-1" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" /><circle fill="white" cx="8" cy="25.5" r="1" /><circle fill="white" cx="23" cy="20" r="1" /><circle fill="white" cx="26" cy="20" r="1" /></>,
  game: <><path d="M2 15Q3 6 10 6q6 2 12 0 7 0 8 9l1 8c0 6-5 7-9 1l-2-2h-8l-2 2c-4 6-9 5-9-1z" /><path d="M7 15h6m-3-3v6" stroke="white" strokeWidth="2.8" strokeLinecap="round" /><circle cx="21" cy="17" r="2" fill="white"/><circle cx="25" cy="13" r="2" fill="#ffbd36" /></>,
  sound: <><path d="M2 13q0-2 2-2h4l7-6q2-1 2 1v20q0 2-2 1l-7-6H4q-2 0-2-2z" /><path d="M21 11q5 5 0 10m4-15q10 10 0 20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" /></>,
  play: <path d="M7 6q0-4 4-2l16 10q3 2 0 4L11 28q-4 2-4-2z" />,
  pause: <><rect x="6" y="4" width="7" height="24" rx="3" /><rect x="19" y="4" width="7" height="24" rx="3" /></>,
  next: <path d="m12 6 10 10-10 10" />,
  back: <path d="M20 6 10 16l10 10" />,
  again: <path d="M6 14a11 11 0 1 1 1 8M5 5v9h9" />,
  check: <path d="m5 16 7 7L27 8" />,
  close: <path d="m7 7 18 18M7 25 25 7" />,
  search: <><circle cx="14" cy="14" r="10" /><path d="m21 21 7 7" /></>,
  focus: <path d="M4 12V5h7m10 0h7v7M4 20v7h7m10 0h7v-7M11 16h10" />,
  tune: <><path d="M4 9h4m8 0h12M4 23h12m8 0h4" /><circle cx="12" cy="9" r="4" /><circle cx="20" cy="23" r="4" /></>,
  timer: <><circle cx="16" cy="18" r="11" /><path d="M13 3h6m-3 4V3m0 10v5l4 2" /></>,
};

export type IconName = keyof typeof shapes;

export function Icon({ name }: { name: IconName }) {
  const filled = ["home", "book", "blocks", "game", "sound", "play", "pause"].includes(name);
  return (
    <svg className="icon" aria-hidden="true" viewBox="0 0 32 32" width="24" height="24"
      fill={filled ? "currentColor" : "none"} stroke={filled ? "none" : "currentColor"}
      strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      {shapes[name]}
    </svg>
  );
}
