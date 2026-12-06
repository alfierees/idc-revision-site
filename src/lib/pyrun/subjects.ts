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
  /** Setup cells that can't run as written (they import a library the
   * browser doesn't have) but that runnable examples further down build on.
   * Keyed by blockId() of the setup cell, which stays read-only. `code` runs
   * in its place when a later example needs a name it defines; it must be the
   * original's own lines with the unavailable ones left out (the test checks
   * this), and it is shown under the cell, so nothing changes silently.
   * `note` says why the cell is read-only. */
  standIns?: Record<string, { code: string; note: string }>;
  /** One-line reasons for read-only examples whose reason isn't visible in
   * their own code (e.g. they use a library imported in an earlier cell).
   * Keyed by blockId(). */
  notes?: Record<string, string>;
  /** Later examples use earlier ones as the student edited them, as a
   * notebook would (edit the clean-up cell, rerun the model cell). */
  liveEdits?: boolean;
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
  // The course's Python is the exam notebook (loan_pipeline.ipynb), quoted
  // cell by cell on the exam-prep code walkthrough. The cells that need only
  // numpy, pandas and scikit-learn run; keras and plotly don't exist in the
  // browser, so the neural network and the charts stay read-only.
  "machine-learning": {
    practice: false,
    notebook: true,
    liveEdits: true,
    runnable: {
      "4b9c5808": "loan pipeline · cell 3, load_data()",
      "29c71fa9": "loan pipeline · cell 6, clean",
      cef04101: "loan pipeline · cell 8, split",
      "60f4d94f": "loan pipeline · cell 10, random forest",
    },
    standIns: {
      "2b751ed8": {
        note: "Read-only: this setup cell imports `keras` (for the neural network) and `plotly` (for the charts), which don't run in the browser. The cells below that need only numpy, pandas and scikit-learn still run: when they need this cell, the site runs these lines of it instead, with the same seed.",
        code: [
          "import numpy as np",
          "import pandas as pd",
          "from sklearn.model_selection import train_test_split",
          "from sklearn.preprocessing import StandardScaler",
          "from sklearn.ensemble import RandomForestClassifier",
          "from sklearn.metrics import accuracy_score",
          "",
          "rng = np.random.default_rng(7)",
        ].join("\n"),
      },
    },
    notes: {
      "1b3ffa57": "Read-only: this cell draws its chart with `plotly`, which doesn't run in the browser.",
      "54f7e8ea": "Read-only: this cell trains the `keras` neural network, which doesn't run in the browser.",
      "67fc6990": "Read-only: this cell needs the neural network's accuracy (`acc_nn`) and draws with `plotly`; neither runs in the browser.",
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
