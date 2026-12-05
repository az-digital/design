// src/components/Pagination/Pagination.tsx
import { jsx, jsxs } from "react/jsx-runtime";
var WINDOW_SIZE = 9;
function wholePages(totalPages) {
  return Math.trunc(totalPages) || 0;
}
function clampPage(page, totalPages) {
  return Math.min(Math.max(1, Math.trunc(page) || 1), Math.max(1, totalPages));
}
function pageWindow(current, totalPages) {
  const count = Math.min(WINDOW_SIZE, totalPages);
  const first = Math.min(Math.max(1, current - Math.floor((count - 1) / 2)), totalPages - count + 1);
  const last = first + count - 1;
  const entries = [];
  if (first > 1) entries.push("ellipsis-start");
  for (let page = first; page <= last; page++) entries.push(page);
  if (last < totalPages) entries.push("ellipsis-end");
  return entries;
}
function Pagination(props) {
  const { label = "Pagination", showCaption = true, hrefTemplate, onPageChange } = props;
  const totalPages = wholePages(props.totalPages);
  if (totalPages <= 1) {
    return null;
  }
  const current = clampPage(props.currentPage, totalPages);
  const item = (key, page, content, ariaLabel) => {
    const isCurrent = page === current;
    const common = {
      className: "page-link",
      "aria-label": ariaLabel,
      "aria-current": isCurrent ? "page" : void 0
    };
    return /* @__PURE__ */ jsx("li", { className: isCurrent ? "page-item active" : "page-item", children: hrefTemplate !== void 0 ? /* @__PURE__ */ jsx("a", { ...common, href: hrefTemplate.split("{page}").join(String(page)), children: content }) : /* @__PURE__ */ jsx("button", { ...common, type: "button", onClick: onPageChange ? () => onPageChange(page) : void 0, children: content }) }, key);
  };
  return /* @__PURE__ */ jsxs("nav", { "aria-label": label, children: [
    /* @__PURE__ */ jsxs("ul", { className: "pagination mb-0", children: [
      current > 1 && item("first", 1, "\xAB First", "First page"),
      current > 1 && item("previous", current - 1, "\u2039 Prev", "Previous page"),
      pageWindow(current, totalPages).map(
        (entry) => typeof entry === "number" ? item(`page-${entry}`, entry, entry, `Page ${entry}`) : /* @__PURE__ */ jsx("li", { className: "page-item disabled", "aria-hidden": "true", children: /* @__PURE__ */ jsx("span", { className: "page-link", children: "\u2026" }) }, entry)
      ),
      current < totalPages && item("next", current + 1, "Next \u203A", "Next page"),
      current < totalPages && item("last", totalPages, "Last \xBB", "Last page")
    ] }),
    showCaption && /* @__PURE__ */ jsxs("p", { className: "fst-italic mt-4 mb-0", children: [
      "Page ",
      current,
      " of ",
      totalPages
    ] })
  ] });
}

export {
  Pagination
};
//# sourceMappingURL=chunk-SHX2YNF6.js.map