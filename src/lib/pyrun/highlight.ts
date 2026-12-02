// Small client-side Python tint for read-only code (step-through view, Parsons
// lines, predict-the-output). Same colours as the server-side rehype-paint pass.
const KW =
  /^(?:def|class|return|if|elif|else|for|while|in|not|and|or|is|import|from|as|with|try|except|finally|raise|pass|break|continue|yield|lambda|global|nonlocal|assert|del|None|True|False)$/;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function highlightPy(src: string): string {
  let out = "";
  const re = /("""[\s\S]*?"""|'''[\s\S]*?'''|[rbfRBF]{0,2}"(?:[^"\\\n]|\\.)*"?|[rbfRBF]{0,2}'(?:[^'\\\n]|\\.)*'?)|(#[^\n]*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(\s*\()?/g;
  let last = 0;
  for (const m of src.matchAll(re)) {
    out += esc(src.slice(last, m.index));
    last = m.index! + m[0].length;
    if (m[1]) out += wrap("tok-str", m[1]);
    else if (m[2]) out += wrap("tok-cm", m[2]);
    else if (m[3]) out += wrap("tok-num", m[3]);
    else if (m[4]) {
      if (KW.test(m[4])) out += wrap("tok-kw", m[4]) + esc(m[5] ?? "");
      else if (m[5]) out += wrap("tok-fn", m[4]) + esc(m[5]);
      else out += esc(m[4]);
    }
  }
  out += esc(src.slice(last));
  // Multi-line strings: close and reopen spans at line breaks so each line is
  // valid HTML on its own (the step view renders line by line).
  return out.replace(/<span class="(tok-\w+)">([^<]*)<\/span>/g, (_m, cls, body: string) =>
    body.split("\n").map((part) => `<span class="${cls}">${part}</span>`).join("\n"),
  );
}

function wrap(cls: string, s: string) {
  return `<span class="${cls}">${esc(s)}</span>`;
}
