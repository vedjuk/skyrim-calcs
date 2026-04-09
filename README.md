# Skyrim calculators

[![Live demo — GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-0366d6?logo=github)](https://vedjuk.github.io/skyrim-calcs/)
[![CI](https://github.com/vedjuk/skyrim-calcs/actions/workflows/ci.yml/badge.svg)](https://github.com/vedjuk/skyrim-calcs/actions/workflows/ci.yml)
[![License: Unlicense](https://img.shields.io/badge/License-Unlicense-blue.svg)](https://unlicense.org/)
[![Last commit](https://img.shields.io/github/last-commit/vedjuk/skyrim-calcs)](https://github.com/vedjuk/skyrim-calcs/commits)

## Live site

**[Skyrim Enchanting Calculator](https://vedjuk.github.io/skyrim-calcs/)** — live on GitHub Pages (`https://vedjuk.github.io/skyrim-calcs/`). Open it in a browser; no clone or local server required.

---

A small static site with an **Enchanting** calculator for *The Elder Scrolls V: Skyrim*. You pick an enchantment, skill, perks, potions, and patch behavior; it shows the **net magnitude** and a **step-by-step formula breakdown**.

The math follows [UESP: Enchanting Effects](https://en.uesp.net/wiki/Skyrim:Enchanting_Effects): skill multiplier curve, **Unofficial Patch vs vanilla** Fortify Enchanting, apparel soul-gem scaling, weapon max magnitude (soul size affects charges, not displayed max strength), integer flooring, and **Destruction perks** on elemental weapon enchantments.

Alchemy and Smithing in the sidebar are placeholders for future calculators.

---

## Open the calculator

**After you enable GitHub Pages** (see below), the app is served from the repository root. GitHub serves **[index.html](index.html)** as the default document when you open the site URL (you do not need to add `/index.html` in the browser).

Use this pattern for your live site (copy into the address bar after Pages is enabled):

`https://YOUR_GITHUB_USERNAME.github.io/skyrim-calculators/`

Replace `YOUR_GITHUB_USERNAME` with your GitHub user or organization name (the same segment as in `github.com/YOUR_GITHUB_USERNAME/skyrim-calculators`). If the repository name on GitHub is not `skyrim-calculators`, use that name as the last path segment instead.

### Enable GitHub Pages (simplest setup)

1. Push this repository to GitHub.
2. On GitHub: **Settings → Pages** (under “Code and automation”).
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose branch **`main`** and folder **`/ (root)`**, then save.
5. After a short build, open the URL above (with your username filled in).

No build step or `dist` folder is required; the HTML, CSS, and JS in the repo root are the published site.

---

## Run locally

The app uses **ES modules**. Use a local HTTP server so imports resolve (opening `index.html` as a `file://` URL is unreliable):

```bash
npx --yes serve .
```

Then open the URL shown in the terminal (for example **http://localhost:3000**). That URL loads **[index.html](index.html)** as the default page.

---

## Tests

```bash
npm test
```

Pure math lives in `enchanting-math.js` and is covered by `enchanting-math.test.js`.

---

## Files

| File | Role |
|------|------|
| `index.html` | Page shell; loads `calculator.js` |
| `styles.css` | Layout and theme |
| `enchantments.js` | Base magnitudes and perk tags per enchant |
| `enchanting-math.js` | UESP-style formulas (shared + testable) |
| `calculator.js` | DOM wiring and breakdown UI |

---

## Notes

- **Weapons:** Maximum displayed magnitude does **not** use soul-gem size; soul size affects **charges**, not max strength (UESP).
- **Vanilla (no USKP):** Fortify Enchanting is modeled as a **flat bonus** to the skill term used in the skill multiplier, not as a separate multiplier (and not as `skill × (1 + potion)`).
- **With USKP:** Fortify Enchanting is a separate multiplier; the skill term uses skill plus direct bonuses (e.g. Ahzidal’s Genius).
