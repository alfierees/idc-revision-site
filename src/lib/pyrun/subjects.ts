// Which courses get runnable Python, and how. Add a course here to switch on
// Run buttons on its Python examples (lectures, problem sets, past papers,
// exam prep, recipes, dictionary).

export interface PySubjectSettings {
  /** A Practice section (exercises, scratchpad, guided projects) and the
   * code cells' "Scratchpad" button. Only for courses with practice content. */
  practice: boolean;
  /** Show the value of an example's last line after it runs, the way a
   * Jupyter/Colab notebook does. For courses taught in notebooks; the Python
   * course teaches scripts, where only print() shows anything. */
  notebook: boolean;
  /** When set, only these examples get Run buttons (keys are blockId() of
   * the code; values say where the example is). The others stay static: they
   * read a data file the site doesn't have, or build on one that does.
   * Leave unset to make every Python example runnable.
   * tests/runnable-blocks.test.ts checks each listed example still exists
   * and runs cleanly. */
  runnable?: Record<string, string>;
}

export const PY_SUBJECTS: Record<string, PySubjectSettings> = {
  "computational-thinking-python": { practice: true, notebook: false },
  "intro-data-science": {
    practice: false,
    notebook: true,
    runnable: {
      "4242e7f4": "lecture 1 · variables and the four basic types",
      "06bc2db6": "lecture 1 · lists",
      "772ecefc": "lecture 1 · dictionaries",
      "38a5eca2": "lecture 1 · functions and imports",
      "10f0583e": "lecture 1 · the weekly table in pandas",
      "b8b53e44": "lecture 6 · rmse and precision@k",
      "ed17f6af": "lecture 7 · text preprocessing",
      "84d9bc23": "lecture 7 · the plate image as a matrix",
      "4d1705d7": "lecture 7 · edge filter convolution",
      "03be57dd": "lecture 8 · forward pass by hand",
    },
  },
};

export const pySettings = (subject: string | undefined): PySubjectSettings | undefined =>
  subject ? PY_SUBJECTS[subject] : undefined;

/** Run buttons on the course's Python examples. */
export const hasRunnablePython = (subject: string | undefined) => !!pySettings(subject);

/** The course has a Practice section. */
export const hasPractice = (subject: string | undefined) => !!pySettings(subject)?.practice;

export const PRACTICE_SUBJECTS = Object.keys(PY_SUBJECTS).filter((slug) => PY_SUBJECTS[slug].practice);
