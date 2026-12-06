// Course data for the Excel lookup explorer. Copied cell for cell from the
// course's own workbooks; nothing here is invented.

/** HA 7 data file (public/papers/excel-data-analysis/ha-7-data.xlsx), sheet "Index&Match", A2:D12. */
export const HA7_APPS_HEADERS = ["Division", "App", "Revenue (K)", "Profit (K)"] as const;
export const HA7_APPS_FIRST_ROW = 3; // the data starts in row 3 (row 2 holds the headers)
export const HA7_APPS: { division: string; app: string; revenue: number; profit: number }[] = [
  { division: "Social", app: "Facebook", revenue: 5602695, profit: 1113697 },
  { division: "Social", app: "Instagram", revenue: 9383221, profit: 5959276 },
  { division: "News", app: "Stocks", revenue: 4636400, profit: 858135 },
  { division: "TV", app: "Netflix", revenue: 7862643, profit: 673147 },
  { division: "Social", app: "Linkedin", revenue: 9349240, profit: 3292228 },
  { division: "News", app: "CNN", revenue: 8933837, profit: 1875307 },
  { division: "Music", app: "Shazam", revenue: 8918683, profit: 3194357 },
  { division: "Games", app: "Clash Royal", revenue: 2636208, profit: 2608889 },
  { division: "Music", app: "Apple Music", revenue: 2626538, profit: 325311 },
  { division: "Music", app: "Youtube", revenue: 2250658, profit: 7612 },
];

/** Lecture 6 class workbook (feedback.xlsx), sheet "employees", the bonus band table in F216:G220. */
export const LEC6_BONUS_FIRST_ROW = 217;
export const LEC6_BONUS_BANDS: { salaryFrom: number; bonus: number }[] = [
  { salaryFrom: 0, bonus: 1000 },
  { salaryFrom: 5000, bonus: 800 },
  { salaryFrom: 8000, bonus: 400 },
  { salaryFrom: 10000, bonus: 200 },
];

/** Real rows of the same "employees" sheet (monthly salary in column J, bonus in column L), from the Lecture 6 note. */
export const LEC6_EMPLOYEES: { name: string; salary: number; bonus: number }[] = [
  { name: "Gadi Guri", salary: 6210, bonus: 800 },
  { name: "Lilach Argov", salary: 4095, bonus: 1000 },
  { name: "Tal Dean", salary: 12060, bonus: 200 },
  { name: "Hanney Pinchasof", salary: 8851, bonus: 400 },
];
