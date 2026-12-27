// Date helpers working on "YYYY-MM-DD" strings in local time (no timezone drift).

export const MESOS = [
  "gener", "febrer", "març", "abril", "maig", "juny",
  "juliol", "agost", "setembre", "octubre", "novembre", "desembre",
];

export const DIES_CURTS = ["dl.", "dt.", "dc.", "dj.", "dv.", "ds.", "dg."];

const DIES_LLARGS = ["diumenge", "dilluns", "dimarts", "dimecres", "dijous", "divendres", "dissabte"];

const pad = (n) => String(n).padStart(2, "0");

export const toISODate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const parseISODate = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const todayISO = () => toISODate(new Date());

// "de març" / "d'abril" — Catalan elision before vowels.
export const deMes = (monthIndex) => {
  const name = MESOS[monthIndex];
  return /^[aeiou]/.test(name) ? `d'${name}` : `de ${name}`;
};

export const formatLongDate = (iso) => {
  const date = parseISODate(iso);
  return `${DIES_LLARGS[date.getDay()]}, ${date.getDate()} ${deMes(date.getMonth())} de ${date.getFullYear()}`;
};

export const formatShortDate = (iso) => {
  const date = parseISODate(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
};

export const formatDateTime = (isoDateTime) => {
  if (!isoDateTime) return "";
  const date = new Date(isoDateTime);
  return `${toISODate(date).split("-").reverse().join("/")} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const monthTitle = (year, month) => {
  const name = MESOS[month];
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
};

// Monday-first grid of 6 weeks (42 cells) covering the given month.
export const monthGrid = (year, month) => {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - offset);
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return { iso: toISODate(date), day: date.getDate(), inMonth: date.getMonth() === month };
  });
};
