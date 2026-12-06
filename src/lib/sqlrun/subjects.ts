// Which courses get runnable SQL, and on which examples. The examples run in
// the browser on SQLite (sql.js), loaded with the course's own Sakila data
// (public/sql/sakila.sqlite.gz, built by scripts/sql/build-sakila.py).
//
// Only examples listed here get a Run button (keys are blockId() of the code,
// as for Python; values say where the example is). An example is listed only
// if SQLite gives the same answer MySQL would. Left static on purpose:
// MySQL-only syntax (USE, SHOW, DATEDIFF, YEAR(), NOW(), WITH ROLLUP),
// fragments, CREATE/INSERT/UPDATE/DELETE examples (SQLite's loose column types
// would let through values MySQL rejects), examples on tables Sakila doesn't
// have, "why does this query error?" questions that SQLite would run, and
// examples that ORDER BY film.rating: it is a MySQL ENUM, sorted in its
// defined order (G, PG, PG-13, R, NC-17), but plain text in SQLite, sorted
// alphabetically, so the groups would come out in a different order.
// tests/sql-runnable-blocks.test.ts checks each listed example still exists
// and runs cleanly.

export interface SqlSubjectSettings {
  runnable: Record<string, string>;
}

export const SQL_SUBJECTS: Record<string, SqlSubjectSettings> = {
  "databases-sql": {
    runnable: {
      "3c9d0015": "lecture 5 · anatomy of a sql statement",
      "05203644": "lecture 5 · course style convention",
      "1f8be36c": "lecture 9 · select and from",
      "d72d564d": "lecture 9 · calculated columns and aliases",
      "fffd70df": "lecture 9 · distinct",
      "126b294d": "lecture 9 · like pattern matching",
      "7bdabba6": "lecture 9 · order by and limit",
      "88dd40f5": "lecture 9 · aggregate functions",
      "25114c73": "lecture 9 · having",
      "8ef31759": "lecture 9 · order of execution",
      "9fe5b644": "lecture 9 · inner join",
      "5541ddb3": "lecture 10 · inner join",
      "696c0751": "lecture 10 · left (outer) join",
      "1c0479f6": "lecture 10 · right (outer) join",
      "118150c3": "lecture 11 · multiple joins",
      "59095263": "lecture 11 · nested subqueries (scalar)",
      "db2d9ab3": "lecture 11 · nested subqueries (in the select list)",
      "35e2b267": "lecture 12 · common table expressions",
      "d1d0e9c4": "lecture 12 · chaining ctes",
      "8e350056": "lecture 13 · views",
      "2e36bfeb": "exam tips · 5. select clauses and the logical order of execution",
      "e510ac88": "exam tips · 6. conditions and pattern matching",
      "6a1f3161": "exam tips · 7. aggregate functions",
      "f11a18dd": "exam tips · 8. group by and having (also under execution order)",
      "fe21dff8": "exam tips · 9. joins",
      "376d1e17": "exam tips · 10. subqueries",
      "62109ada": "exam tips · 11. null handling (also under null handling)",
      "e5bb2f88": "exam tips · 13. case (conditional logic)",
      "274c5eb5": "exam tips · 14. common table expressions (ctes)",
      "b50ced63": "exam tips · 15. window functions",
      "b3de044a": "exam tips · basic select and filtering",
      "3b9a1293": "exam tips · basic select and filtering",
      "23a4d30b": "exam tips · basic select and filtering",
      "12257566": "exam tips · aggregate functions and group by",
      "af150cd3": "exam tips · aggregate functions and group by",
      "25eaba28": "exam tips · aggregate functions and group by",
      "4f764373": "exam tips · joins",
      "90c333eb": "exam tips · joins",
      "06a0e0cc": "exam tips · joins",
      "55f16625": "exam tips · subqueries",
      "5ed256f8": "exam tips · subqueries",
      "75c58920": "exam tips · subqueries",
      "2021d191": "exam tips · case",
      "20a5734e": "exam tips · string and date functions",
      "e2c18972": "exam tips · window functions",
      "574a0fc1": "exam tips · window functions",
      "9517f96f": "exam tips · ctes",
      "26f8abad": "exam tips · ctes",
      "a8c955d9": "exam tips · set operations",
      "ec7543cc": "exam tips · set operations",
      "cf079c0f": "exam tips · execution order",
      "c5dbc406": "exam tips · complex multi-concept",
      "4f858f22": "exam tips · complex multi-concept",
      "6649fae2": "exam tips · performance and best practice",
      "8da643d0": "exam tips · performance and best practice",
      "f3b53ebd": "exam tips · tricky concepts",
      "3b420a9a": "exam tips · tricky concepts",
      "12a7bfc2": "exam tips · tricky concepts",
      "0bd2f0c0": "exam tips · tricky concepts",
      "498aa331": "exam tips · real-world scenarios",
      "010693d9": "exam tips · real-world scenarios",
    },
  },
};

export const sqlSettings = (subject: string | undefined): SqlSubjectSettings | undefined =>
  subject ? SQL_SUBJECTS[subject] : undefined;

/** Run buttons on the course's SQL examples. */
export const hasRunnableSql = (subject: string | undefined) => !!sqlSettings(subject);
