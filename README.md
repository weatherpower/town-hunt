# Town Hunt

A free couch game for two. Google Street View drops you on a real street, you look around, and you each guess which town you're in. It's built for the TV: big signs, remote-friendly controls, and no account needed.

**Play:** https://weatherpower.github.io/town-hunt/play.html
**Landing page:** https://weatherpower.github.io/town-hunt/

![A round of Town Hunt: a Street View road with four green highway-sign answers](assets/round.jpg)

## How to play

1. Street View puts you on a random street in a real town.
2. Look around: drag to look, click the road to walk, read the signs. If the view is boring, **New street** moves you somewhere else in the same town.
3. Each player secretly picks one of four towns. The reveal shows the real town, the street address, who got it right and a map.

### Modes

- **Head to Head:** 5, 10 or 15 rounds. Players alternate who picks first and guesses stay hidden until both are locked in.
  - A right answer is worth 100.
  - Three right in a row starts a hot streak worth +25 a round.
  - The final round counts double.
- **Road Trip:** team up and pick together. Every wrong answer is a flat tire, and three flats ends the trip. The game tracks the towns you clear and the miles you drive, and keeps your best trip for each pack.

### Extras

- **Auto pick** spins a roulette across the signs and locks one in. **Surprise me** does the same for the game settings.
- **Shot clock** (30s or 60s) auto-picks when time runs out.
- **Twist rounds** are worth +50: Foggy Morning, Night Drive, Upside Down, Old Postcard and Tunnel Vision.
- **50/50 lifeline:** once per game, only when you're picking second.
- **Hint:** shows the state or country.
  - Head to Head: it halves that round's points.
  - Road Trip: you get 3 per trip.
- End-of-game **awards** and an **all-time head-to-head record**, saved in your browser.

### Controls

| Key | Action |
| --- | --- |
| `1`–`4` | Pick a town |
| `A` | Auto pick |
| `H` | Hint |
| `L` | 50/50 lifeline |
| `N` | New street in the same town |
| `Q` / `E` | Turn left / right |
| `M` | Sound on/off |
| `F` | Full screen |
| Arrows + Enter | Move between buttons (TV remotes) |

## Run it yourself

The whole game is one file, [`play.html`](play.html), with no build step and no server. Download it and double-click, or open the hosted version. The computer needs to be online for Street View.

To host your own copy, fork this repo and turn on **GitHub Pages** (Settings → Pages → deploy from the `main` branch, root folder).

## Add towns

Towns live in the `PACKS` table near the top of the script in `play.html`:

```js
["Mount Pleasant", "TX", 33.1568, -94.9683, ["Mt Pleasant"]]
//  name           state  lat      lng       aliases (optional)
```

- The game picks random spots within `spread` meters of those coordinates.
- It only uses a spot when Google's address for it contains the town name or one of the aliases.

After editing, check that every town has Street View coverage (needs Node 18 or later):

```bash
node tools/check-towns.mjs            # every pack
node tools/check-towns.mjs redriver   # one pack
```

A town that fails usually needs better downtown coordinates, or an alias that matches how Google spells the town in its addresses.

## How it works

- Panoramas show through Google's keyless Street View embed (`google.com/maps/embed`).
- Google's address card in the corner would give the answer away, so the scoreboard covers it. On the Upside Down twist, a second panel covers the corner the card flips to.
- To find a panorama near each town, the game calls the same `SingleImageSearch` lookup Google Maps uses itself. It only keeps official Google car imagery.

## Disclaimer

Town Hunt is not affiliated with or endorsed by Google. Street View imagery and maps are © Google and shown through Google's own embeds. The panorama lookup isn't an official, documented API, so it could change or stop working. If it breaks, the game shows a "Can't reach Google Street View" message.

## License

[MIT](LICENSE)
