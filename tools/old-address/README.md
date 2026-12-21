# The page left at the old address

Once Sutras is served from Cloudflare (DATA-SPEC 3.24), https://shubhamm73.github.io/sutras/ becomes this page, so the old
address no longer serves the repository's files. The workflow "Old address" (.github/workflows/old-address.yml) puts these
two files there, with NEW_ADDRESS replaced by the new address. It works only after the owner sets Settings > Pages >
Source to "GitHub Actions". They hold no app code.

- `index.html`: reads this browser's saved Sutras reading (it is the same address, so it can), and opens the new address with
  it in the link's fragment (`#carry=v1.…`, read by src/js/00c-carry.js; the fragment never reaches a server). A reader who
  opens Sutras from an installed icon sees one button and a line about installing again; everyone else is moved at once.
  A shared link keeps its ?go= part.
- `sw.js`: replaces the app's offline copy at the old address with nothing, so the old icon always reaches this page.

Undo: set Settings > Pages > Source back to "Deploy from a branch", main, / (root).
