# Daraz.pk Playwright Automation

End-to-end UI automation for [Daraz.pk](https://www.daraz.pk), built with
[Playwright](https://playwright.dev) and the Page Object Model (POM). Covers the
core shopping flow: homepage → search → filters → product details.

## What's automated

| Task | Spec file |
|---|---|
| Homepage loads successfully | `tests/homepage.spec.ts` |
| Search for "electronics" and verify results | `tests/search.spec.ts` |
| Apply a brand filter and verify results update | `tests/filters.spec.ts` |
| Apply a price filter (500–5000 PKR) and verify results update | `tests/filters.spec.ts` |
| Validate product count > 0 on results | `tests/search.spec.ts`, `tests/filters.spec.ts` |
| Open a product details page and verify it loads | `tests/product-details.spec.ts` |
| Check "Free Shipping" indicator on the details page | `tests/product-details.spec.ts` |

## Project structure

```
daraz-playwright-automation/
├── playwright.config.ts       # Playwright test runner configuration
├── pages/                     # Page Object Model classes
│   ├── HomePage.ts
│   ├── SearchResultsPage.ts
│   └── ProductDetailsPage.ts
├── tests/                     # Test specs (one per workflow area)
│   ├── homepage.spec.ts
│   ├── search.spec.ts
│   ├── filters.spec.ts
│   └── product-details.spec.ts
└── package.json
```

## Page Object Model

Each page of the site that the tests interact with has a corresponding class
under `pages/`, exposing locators and user-facing actions (`searchFor`,
`applyPriceFilter`, `openProductByIndex`, …) instead of raw selectors in the
test files. Tests only call these methods and make assertions — they never
touch a CSS selector directly. This keeps the tests readable and means a UI
change only requires updating one page object, not every test that uses it.

## Requirements

- Node.js 18+
- npm

## Setup

```bash
git clone <this-repo-url>
cd daraz-playwright-automation
npm install
npx playwright install chromium
```

> If `npx playwright install chromium` reports missing OS libraries on Linux,
> run `npx playwright install-deps chromium` first (needs sudo), or use a
> machine/container with the dependencies already present.

## Running the tests

```bash
npm test               # headless run, all specs
npm run test:headed    # watch the browser while it runs
npm run test:debug     # step through with the Playwright Inspector
```

View the HTML report after a run:

```bash
npm run report
```

Run a single spec file:

```bash
npx playwright test tests/filters.spec.ts
```

## Notes on the automated site behavior

- **Selectors** are built on Daraz's own stable attributes where available
  (`#q` for the search box, `data-qa-locator="product-item"` for result
  cards) and on visible labels/placeholders elsewhere (`Min`/`Max` price
  inputs), rather than on generated CSS class names, which change between
  deployments.
- **Brand filter**: on the live search-results sidebar, the "Brand" panel
  lists matching brand/seller stores; selecting one navigates to that brand's
  own filtered result set (confirmed by inspecting the page — it is not an
  in-place multi-select facet for this query). The test reflects that real
  behavior: it clicks the first brand entry and asserts the URL changes and
  that the destination page still shows products.
- **Free Shipping indicator**: this label is shown per seller/promotion and
  is not present on every product. The test checks for it and asserts it is
  visible when present, and records a note (not a failure) when it is absent
  — matching the task's own "visible if available" wording.
- Because this suite drives a real, third-party production site, selectors
  and copy can change over time or vary by promotion/region; if a test
  starts failing, re-run with `--headed` or `--debug` first to see what
  changed before updating the relevant page object.
