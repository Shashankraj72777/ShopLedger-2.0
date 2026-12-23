const paths = {
  overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  sales: "M5 3h14v18l-3-2-4 2-4-2-3 2z M9 8h6 M9 12h5",
  inventory: "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5",
  buying: "M2 4h3l3 12h11l3-9H6 M10 20a1 1 0 1 0 0 .1 M19 20a1 1 0 1 0 0 .1",
  credit:
    "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0 M16 4q6 3 0 7 M18 15q4 1 4 6",
  expenses: "M4 7h16v14H4q-2 0-2-2V6q0-2 3-2h12v3 M21 12h-6v5h6z",
  reports: "M4 20V10 M12 20V4 M20 20V7",
  plus: "M12 5v14 M5 12h14",
  arrow: "M4 12h16 M14 6l6 6-6 6",
  up: "M3 17l6-6 4 4 8-9 M14 6h7v7",
  cash: "M6 5h12 M6 9h12 M7 5h3a5 5 0 0 1 0 10H7l7 6",
  calendar: "M4 5h16v16H4z M4 10h16 M8 3v4 M16 3v4",
  download: "M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5",
  close: "M6 6l12 12M6 18L18 6",
  alert: "M12 3l10 18H2z M12 10v4 M12 17v.1",
  print: "M6 9V3h12v6 M5 18H2V9h20v9h-3 M6 14h12v7H6z",
};
export const icon = (k) =>
  '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[k] +
  '"/></svg>';
