// Order matches the three rows of illustrations in /art/kata.webp.
const syllables = [
  ["bo", "la"], ["bu", "ku"], ["ba", "ju"],
  ["su", "su"], ["sa", "pi"], ["sa", "pu"],
  ["ku", "da"], ["to", "pi"], ["ro", "ti"],
] as const;

export const words = syllables.map((parts) => ({ name: parts.join(""), parts }));
