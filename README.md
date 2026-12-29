# New Life Sangam website

A fast, modern website for the New Life Sangam: savings rules, loan products and rates, EMI calculator, loan eligibility checker, ratios, and full financial statements (balance sheet, income and expenditure, receipts and payments, loan portfolio, bank reconciliation).

Plain HTML, CSS and JavaScript. No build step, no server, no database.

## Files

| File | What it is |
|---|---|
| `index.html` | All page content. Edit this to change text and numbers. |
| `style.css` | Navy and teal design, layout, dark mode. |
| `script.js` | Menu, tabs, EMI calculator, eligibility checker, animations. |
| `.github/workflows/pages.yml` | Deploys the site automatically on every push to `main`. |
| `.nojekyll` | Tells GitHub Pages to serve files as they are. |

## Fill in your details

Search `index.html` for `[` and replace every yellow placeholder (registration number, names, phone numbers, bank details, address). The figures in the Accounts section are examples: replace them with audited numbers, then delete the yellow "Example figures" note.

If you change loan rates, update both the rates table in `index.html` and the `LOANS` list at the top of `script.js`.

## Publish with GitHub Pages

1. Create a new public repository on GitHub, for example `new-life`.
2. Push these files to the `main` branch:

```bash
cd new-life
git init
git add .
git commit -m "New Life Sangam website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/new-life.git
git push -u origin main
```

3. On GitHub open **Settings → Pages**, and under **Build and deployment** set **Source** to **GitHub Actions**.
4. Open the **Actions** tab and wait for "Deploy New Life Sangam to GitHub Pages" to finish (about 1 minute).
5. Your site is live at `https://YOUR-USERNAME.github.io/new-life/`.

Without Git: upload the files on github.com (**Add file → Upload files**), then in **Settings → Pages** set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`.

## Important

New Life is a community savings and credit group, not a bank. Keep that wording on the site, and accept savings only from members. Do not publish full Aadhaar numbers, full account numbers or members' personal phone numbers without consent: the site is public.
