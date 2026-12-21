/**
 * tool-card.js
 * Reusable accessible card component for tools on the dashboard and category views.
 */
import { h } from "../core/dom.js";
import { icon } from "../core/icons.js";
import { CATEGORY_BY_ID } from "../tools/index.js";

export function renderToolCard(tool, { isFavorite, onToggleFavorite }) {
  const category = CATEGORY_BY_ID[tool.category];

  const favBtn = h(
    "button",
    {
      type: "button",
      class: `fav-btn${isFavorite ? " is-active" : ""}`,
      "aria-pressed": String(isFavorite),
      "aria-label": isFavorite ? `Remove ${tool.title} from favorites` : `Add ${tool.title} to favorites`,
      title: isFavorite ? "Remove from favorites" : "Add to favorites",
      onclick: (event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggleFavorite(tool.id);
      },
    },
    icon("star"),
  );

  return h(
    "article",
    { class: "tool-card" },
    h(
      "div",
      { class: "tool-card__top" },
      h("span", { class: "tool-card__icon", "aria-hidden": "true" }, icon(tool.icon)),
      h(
        "div",
        { class: "tool-card__meta" },
        category ? h("span", { class: "pill" }, category.shortTitle) : null,
        favBtn,
      ),
    ),
    h(
      "h3",
      { class: "tool-card__title" },
      h("a", { href: `#/tool/${tool.id}`, class: "tool-card__link" }, tool.title),
    ),
    h("p", { class: "tool-card__desc" }, tool.description),
  );
}
