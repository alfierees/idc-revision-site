// sql.js ships no types; engine.ts types the parts the site uses.
declare module "sql.js" {
  const initSqlJs: (config?: { locateFile?: (file: string) => string }) => Promise<unknown>;
  export default initSqlJs;
}
