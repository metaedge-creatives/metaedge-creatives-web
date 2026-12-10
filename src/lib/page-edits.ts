import { safeWebsiteLink } from "./website-config";
export type PageEdit = {
  selector: string;
  text?: string;
  href?: string;
  src?: string;
  alt?: string;
  bgImage?: string;
  color?: string;
  bgColor?: string;
  fontSize?: string;
  fontWeight?: string;
  fontFamily?: string;
  lineHeight?: string;
  padding?: string;
  margin?: string;
  borderRadius?: string;
  width?: string;
  height?: string;
  objectFit?: "cover" | "contain" | "fill" | "none";
  textAlign?: "left" | "center" | "right";
  hidden?: boolean;
};
export function validPageEdit(edit: PageEdit): boolean {
  return (
    !!edit.selector &&
    edit.selector.length < 1000 &&
    (!edit.href || safeWebsiteLink(edit.href)) &&
    (!edit.src || /^(https:\/\/|\/(?!\/))[^\s]+$/i.test(edit.src)) &&
    (!edit.bgImage || /^(https:\/\/|\/(?!\/))[^\s]+$/i.test(edit.bgImage))
  );
}
export function elementSelector(el: Element, root: Element): string {
  const parts: string[] = [];
  let node: Element | null = el;
  while (node && node !== root) {
    const parent: Element | null = node.parentElement;
    if (!parent) break;
    const position =
      Array.from(parent.children)
        .filter((v) => v.tagName === node?.tagName)
        .indexOf(node) + 1;
    parts.unshift(`${node.tagName.toLowerCase()}:nth-of-type(${position})`);
    node = parent;
  }
  return parts.join(" > ");
}
export function editableElement(target: Element, root: Element): Element | null {
  if (!root.contains(target)) return null;
  const element = target.closest("svg") ? target.closest("a,button") : target;
  return element && element !== root && !element.closest("script,style,iframe,input,textarea,select,svg") ? element : null;
}
export function readPageElement(el: Element, root: Element): PageEdit {
  const link = el.closest("a");
  return {
    selector: elementSelector(el, root),
    ...(el.tagName === "IMG" ? { src: el.getAttribute("src") ?? "", alt: el.getAttribute("alt") ?? "" } : {
      text: Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(""),
    }),
    ...(link === el ? { href: link.getAttribute("href") ?? "" } : {}),
  };
}
// Snapshots belong to this preview only; persisted edits remain simple JSON.
export function createPageEditPreview(root: Element) {
  const originals = new Map<Element, { attributes: [string, string][]; text: [Node, string | null][] }>();
  return (edits: PageEdit[]) => {
    for (const [el, original] of originals) {
      if (!root.contains(el)) { originals.delete(el); continue; }
      for (const attr of Array.from(el.attributes)) {
        if (!attr.name.startsWith("data-me-")) el.removeAttribute(attr.name);
      }
      for (const [name, value] of original.attributes) el.setAttribute(name, value);
      for (const [node, text] of original.text) if (node.parentNode === el) node.textContent = text;
    }
    for (const edit of edits) {
      if (!validPageEdit(edit)) continue;
      let el: Element | null = null;
      try { el = root.querySelector(edit.selector); } catch { continue; }
      if (!el) continue;
      const elements = [el, ...Array.from(el.closest("picture")?.querySelectorAll("source") ?? [])];
      for (const node of elements) {
        if (!originals.has(node)) originals.set(node, {
          attributes: Array.from(node.attributes).filter((a) => !a.name.startsWith("data-me-")).map((a) => [a.name, a.value]),
          text: Array.from(node.childNodes).filter((n) => n.nodeType === 3).map((n) => [n, n.textContent]),
        });
      }
    }
    applyPageEdits(root, edits);
  };
}
export function applyPageEdits(root: Element, edits: PageEdit[]) {
  for (const edit of edits) {
    if (!validPageEdit(edit)) continue;
    let el: Element | null;
    try {
      el = root.querySelector(edit.selector);
    } catch {
      continue;
    }
    if (!el || /^(SCRIPT|STYLE|IFRAME|INPUT|TEXTAREA|SELECT|FORM)$/.test(el.tagName)) continue;
    if (edit.text !== undefined) {
      const nodes = Array.from(el.childNodes).filter(
        (n) => n.nodeType === 3 && n.textContent?.trim(),
      );
      if (nodes[0]) {
        if (nodes[0].textContent !== edit.text) nodes[0].textContent = edit.text;
        for (const node of nodes.slice(1)) if (node.textContent !== "") node.textContent = "";
      }
      else if (!el.children.length && el.textContent !== edit.text) el.textContent = edit.text;
    }
    for (const key of ["href", "src", "alt"] as const)
      if (edit[key] !== undefined && el.getAttribute(key) !== edit[key])
        el.setAttribute(key, edit[key]);
    if (edit.src !== undefined && el.tagName === "IMG") {
      el.removeAttribute("srcset");
      el.removeAttribute("sizes");
      el.closest("picture")?.querySelectorAll("source").forEach((source) => source.removeAttribute("srcset"));
    }
    const HTMLElementClass = el.ownerDocument.defaultView?.HTMLElement;
    if (HTMLElementClass && el instanceof HTMLElementClass) {
      if (edit.bgImage !== undefined) {
        el.style.backgroundImage = edit.bgImage ? `url("${edit.bgImage}")` : "";
        if (edit.bgImage) {
          el.style.backgroundSize = "cover";
          el.style.backgroundPosition = "center";
        }
      }
      if (edit.color !== undefined) el.style.color = edit.color;
      if (edit.bgColor !== undefined) el.style.backgroundColor = edit.bgColor;
      if (edit.fontSize !== undefined) el.style.fontSize = edit.fontSize;
      if (edit.fontWeight !== undefined) el.style.fontWeight = edit.fontWeight;
      for (const key of ["fontFamily", "lineHeight", "padding", "margin", "borderRadius", "width", "height", "objectFit"] as const) {
        if (edit[key] !== undefined) el.style[key] = edit[key];
      }
      if (edit.textAlign !== undefined) el.style.textAlign = edit.textAlign;
    }
    if (edit.hidden) el.setAttribute("hidden", "");
    else el.removeAttribute("hidden");
  }
}
