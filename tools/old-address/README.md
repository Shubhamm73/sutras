# The page left at the old address

When the Sutras repository goes private, GitHub stops serving https://shubhamm73.github.io/sutras/. These two files then go,
unchanged except for the new address, into the folder `sutras/` of the public repository `Shubhamm73/shubhamm73.github.io`
(GitHub Pages on, branch main). They hold no app code.

- `index.html`: reads this browser's saved Sutras reading (it is the same address, so it can), and opens the new address with
  it in the link's fragment (`#carry=v1.…`, read by src/js/00c-carry.js; the fragment never reaches a server). A reader who
  opens Sutras from an installed icon sees one button and a line about installing again; everyone else is moved at once.
  A shared link keeps its ?go= part.
- `sw.js`: replaces the app's offline copy at the old address with nothing, so the old icon always reaches this page.

Before copying: replace every `NEW_ADDRESS` with the new address, ending in `/` (for example https://sutras.NAME.workers.dev/).
Undo: make the Sutras repository public again and delete the folder `sutras/` from the public repository.
