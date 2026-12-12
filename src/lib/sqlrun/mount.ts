// Turns the course's listed SQL examples (SQL_SUBJECTS in subjects.ts) into
// runnable SqlCells. Other SQL examples on the page stay as they are.
import { h, render } from "preact";
import SqlCell from "../../components/sql/SqlCell";
import { blockId } from "../pyrun/block-id";
import { sqlSettings } from "./subjects";

function langOf(block: Element): string {
  return (block.querySelector(":scope > .code-bar .lang")?.textContent ?? "").trim().toLowerCase();
}

export function mountSql(subject: string) {
  const settings = sqlSettings(subject);
  if (!settings) return;
  const blocks = Array.from(document.querySelectorAll(".codeblock:not(.pycell-box)")).filter((block) => langOf(block) === "sql");
  for (const block of blocks) {
    const pre = block.querySelector(":scope > pre");
    const codeElement = pre?.querySelector("code");
    if (!(pre instanceof HTMLElement) || !codeElement) continue;
    const code = (codeElement.textContent ?? "").replace(/\n$/, "");
    if (!(blockId(code) in settings.runnable)) continue;
    const host = document.createElement("div");
    host.className = "pycell-host";
    block.replaceWith(host);
    render(h(SqlCell, { code, staticCode: pre }), host);
  }
}
