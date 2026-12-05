"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/components/Pagination/index.ts
var Pagination_exports = {};
__export(Pagination_exports, {
  Pagination: () => Pagination
});
module.exports = __toCommonJS(Pagination_exports);

// src/components/Pagination/Pagination.tsx
var import_jsx_runtime = require("react/jsx-runtime");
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
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: isCurrent ? "page-item active" : "page-item", children: hrefTemplate !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", { ...common, href: hrefTemplate.split("{page}").join(String(page)), children: content }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { ...common, type: "button", onClick: onPageChange ? () => onPageChange(page) : void 0, children: content }) }, key);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", { "aria-label": label, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", { className: "pagination mb-0", children: [
      current > 1 && item("first", 1, "\xAB First", "First page"),
      current > 1 && item("previous", current - 1, "\u2039 Prev", "Previous page"),
      pageWindow(current, totalPages).map(
        (entry) => typeof entry === "number" ? item(`page-${entry}`, entry, entry, `Page ${entry}`) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { className: "page-item disabled", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "page-link", children: "\u2026" }) }, entry)
      ),
      current < totalPages && item("next", current + 1, "Next \u203A", "Next page"),
      current < totalPages && item("last", totalPages, "Last \xBB", "Last page")
    ] }),
    showCaption && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "fst-italic mt-4 mb-0", children: [
      "Page ",
      current,
      " of ",
      totalPages
    ] })
  ] });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  Pagination
});
//# sourceMappingURL=Pagination.cjs.map