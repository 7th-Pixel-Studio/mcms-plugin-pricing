/**
 * Pricing table for MCMS.
 *
 * An element with the plugin hook "pricing" holds plans ("pricing:plan").
 * With "periods=Monthly,Yearly" on the group, a switch chooses the billing
 * period, and every price ("pricing:price", options "monthly=$19/month;
 * yearly=$190/year") shows the chosen period's text. Elements with
 * "pricing:only" and "period=yearly" show only for that period.
 *
 * A plan with "featured=yes" stands out; "badge=Most popular" adds a badge.
 * Without JavaScript the prices show the text the editor gave them.
 */
(() => {
  "use strict";

  const PLUGIN = "pricing";

  /** @type {Record<string, any>} */
  const mcms = window.MCMS || {};
  /** @type {Record<string, unknown>} */
  const settings = typeof mcms.pluginSettings === "function" ? mcms.pluginSettings(PLUGIN) : {};
  const switchLabel =
    typeof settings.switch_label === "string" && settings.switch_label.trim()
      ? settings.switch_label.trim()
      : "Billing period";

  /**
   * @param {string} value
   * @returns {Record<string, string>}
   */
  const parseOptions = (value) => {
    /** @type {Record<string, string>} */
    const options = {};
    value.split(/(?<!\\);/).forEach((part) => {
      const index = part.indexOf("=");
      if (index > 0) {
        options[part.slice(0, index).trim().toLowerCase()] = part
          .slice(index + 1)
          .replace(/\\;/g, ";")
          .trim();
      }
    });
    return options;
  };

  /** @param {Element} element */
  const optionsOf = (element) =>
    parseOptions(element.getAttribute("data-mcms-plugin-options") || "");

  /** @param {string} value */
  const key = (value) => value.trim().toLowerCase();

  const yes = (/** @type {string | undefined} */ value) =>
    ["yes", "true", "1", "on"].includes(key(value || ""));

  let groupCount = 0;

  /**
   * Elements of a group that belong to it, not to a group nested inside.
   *
   * @param {HTMLElement} group
   * @param {string} hook
   * @returns {HTMLElement[]}
   */
  const partsOf = (group, hook) =>
    /** @type {HTMLElement[]} */ ([
      ...group.querySelectorAll(`[data-mcms-plugin="${hook}"]`),
    ]).filter((element) => element.closest('[data-mcms-plugin="pricing"]') === group);

  /**
   * Show one period's prices.
   *
   * @param {HTMLElement} group
   * @param {string} period
   */
  const showPeriod = (group, period) => {
    group.dataset.mcmsPricingPeriod = period;
    partsOf(group, "pricing:price").forEach((price) => {
      const options = optionsOf(price);
      const value = options[period];
      if (value !== undefined) {
        if (!price.dataset.mcmsPricingOriginal) {
          price.dataset.mcmsPricingOriginal = price.textContent || "";
        }
        price.textContent = value;
      }
    });
    partsOf(group, "pricing:only").forEach((element) => {
      const only = key(optionsOf(element).period || "");
      element.hidden = Boolean(only) && only !== period;
    });
  };

  /** @param {HTMLElement} group */
  const setUp = (group) => {
    const options = optionsOf(group);
    group.dataset.mcmsPricing = "ready";

    partsOf(group, "pricing:plan").forEach((plan) => {
      const planOptions = optionsOf(plan);
      if (yes(planOptions.featured)) {
        plan.dataset.mcmsPricingFeatured = "true";
      }
      if (planOptions.badge) {
        const badge = document.createElement("span");
        badge.className = "mcms-pricing__badge";
        badge.textContent = planOptions.badge;
        plan.prepend(badge);
      }
    });

    const periods = (options.periods || "")
      .split(",")
      .map((label) => label.trim())
      .filter(Boolean);
    if (periods.length < 2) {
      return;
    }
    groupCount += 1;
    const chosen = key(options.default || periods[0] || "");

    const fieldset = document.createElement("fieldset");
    fieldset.className = "mcms-pricing__switch";
    const legend = document.createElement("legend");
    legend.className = "mcms-pricing__legend";
    legend.textContent = options.label || switchLabel;
    fieldset.append(legend);
    periods.forEach((label) => {
      const wrapper = document.createElement("label");
      wrapper.className = "mcms-pricing__option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = `mcms-pricing-${groupCount}`;
      input.value = key(label);
      input.checked = key(label) === chosen;
      input.addEventListener("change", () => showPeriod(group, key(label)));
      const text = document.createElement("span");
      text.textContent = label;
      wrapper.append(input, text);
      fieldset.append(wrapper);
    });
    if (options.note) {
      const note = document.createElement("p");
      note.className = "mcms-pricing__note";
      note.textContent = options.note;
      fieldset.append(note);
    }
    group.before(fieldset);
    showPeriod(group, chosen);
  };

  const start = () => {
    document.querySelectorAll('[data-mcms-plugin="pricing"]').forEach((element) => {
      if (element instanceof HTMLElement && !element.dataset.mcmsPricing) {
        setUp(element);
      }
    });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
