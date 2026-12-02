// Courses whose Python examples get Run buttons and which have a Practice
// section (exercises, scratchpad, projects). Add a slug here to switch it on.
export const PY_SUBJECTS = new Set(["computational-thinking-python"]);

export const hasPython = (subject: string | undefined) => !!subject && PY_SUBJECTS.has(subject);
