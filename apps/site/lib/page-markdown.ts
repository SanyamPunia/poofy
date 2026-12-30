/**
 * Turns a rendered docs article into Markdown, for the "Copy page" button.
 * It reads the DOM at click time, so the copy always matches the page.
 */

/** Code block header labels to fence languages. */
const FENCE: Record<string, string> = {
  JavaScript: "js",
  TypeScript: "ts",
  React: "tsx",
  Terminal: "sh",
};

/** Controls, menus, icons and demo pads are not content. */
const SKIP = "button, nav, svg, [aria-hidden='true'], [data-fx-pad]";

const squash = (text: string): string => text.replace(/\s+/g, " ").trim();

function inline(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  if (!(node instanceof Element) || node.matches(SKIP)) return "";
  if (node.tagName === "CODE") return `\`${node.textContent ?? ""}\``;
  const text = [...node.childNodes].map(inline).join("");
  // A heading's permalink is navigation. Keep the heading text in the export.
  if (node instanceof HTMLAnchorElement && !node.hasAttribute("data-heading-anchor"))
    return `[${squash(text)}](${node.href})`;
  return text;
}

function table(el: Element): string {
  const rows = [...el.querySelectorAll("tr")].map(
    (tr) =>
      `| ${[...tr.children].map((cell) => squash(inline(cell)).replaceAll("|", "\\|")).join(" | ")} |`,
  );
  const width = el.querySelector("tr")?.children.length ?? 0;
  rows.splice(1, 0, `|${" --- |".repeat(width)}`);
  return rows.join("\n");
}

function walk(el: Element, out: string[]): void {
  for (const child of el.children) {
    if (child.matches(SKIP)) continue;
    const tag = child.tagName;
    const lang = child.getAttribute("data-code-lang");
    if (lang !== null) {
      const code = child.getAttribute("data-code") ?? "";
      out.push(`\`\`\`${FENCE[lang] ?? ""}\n${code}\n\`\`\``);
    } else if (/^H[1-6]$/.test(tag)) {
      out.push(`${"#".repeat(Number(tag[1]))} ${squash(inline(child))}`);
    } else if (tag === "P") {
      out.push(squash(inline(child)));
    } else if (tag === "UL" || tag === "OL") {
      out.push([...child.children].map((li) => `- ${squash(inline(li))}`).join("\n"));
    } else if (tag === "TABLE") {
      out.push(table(child));
    } else {
      walk(child, out);
    }
  }
}

export function pageMarkdown(root: Element): string {
  const out: string[] = [];
  walk(root, out);
  return `${out.filter(Boolean).join("\n\n")}\n`;
}
