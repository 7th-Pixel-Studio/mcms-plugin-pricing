# Pricing table for MCMS

Plan cards for sites built with
[django-mcms](https://github.com/7th-Pixel-Studio/django-mcms):

- Cards of equal height with their buttons lined up, side by side on wide
  screens and stacked on phones.
- A **featured** plan with a border and a badge ("Most popular").
- Feature lists with ticks.
- A **switch between billing periods** (monthly and yearly) that changes
  every price, and lines that show for one period only ("Billed $290 once a
  year").
- Without JavaScript the cards and the featured plan still show, with the
  prices the editor typed.

Needs django-mcms 0.3.0 or later.

## Install

In the admin, **MCMS Plugins › Plugin store**, install **Pricing table**
and tick **Active**. Or, from a ZIP of this repository: **MCMS Plugins ›
Plugins › Upload**.

## Template

**Pricing table**: three plans with monthly and yearly prices; the middle
one is featured.

## How it is made

| Element | Plugin | Plugin options |
| --- | --- | --- |
| A Grid (the table) | `pricing` | `periods=Monthly,Yearly; note=Yearly: two months free` |
| A Stack in it (one per plan) | `pricing:plan` | `featured=yes; badge=Most popular` (optional) |
| A Paragraph in a plan (the price) | `pricing:price` | `monthly=$29 / month; yearly=$290 / year` |
| Any element in a plan | `pricing:only` | `period=yearly`: shown for that period only |

Put the plan's name, description, price, feature list and button in the
plan, in that order: the **last element** (the button) sits at the bottom
of the card, so the buttons line up.

Options are `key=value` pairs separated by `;`.

### Table options

| Option | Meaning |
| --- | --- |
| `periods` | Two or more period names, separated by commas: they label the switch. Without it there is no switch |
| `default` | The period shown first (default: the first) |
| `note` | A line under the switch |
| `label` | What screen readers call the switch (default: the *Switch name* setting) |

### Prices

A price's options name each period in lower case: with
`periods=Monthly,Yearly`, a price has `monthly=…; yearly=…`. Its own text
is shown without JavaScript, so make it the default period's price.

## Settings

**MCMS Plugins › Plugin settings › Add**, choose the site and `pricing`:
the **Switch name** for screen readers, and an **Accent colour** for the
featured border, badge, ticks and chosen period (empty: the theme's
accent).

## Styling

Plans have `data-mcms-pricing-featured="true"` when featured; the badge is
`.mcms-pricing__badge`, the switch `.mcms-pricing__switch` (radio buttons
inside `.mcms-pricing__option`). The table has
`data-mcms-pricing-period` with the period shown.

## Licence

BSD 3-Clause; see [LICENSE](LICENSE).
