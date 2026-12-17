# Town Hunt

A free couch game for two. Google Street View drops you somewhere real, you look around, and you each guess which town you're in, or whose railroad tracks you're looking at. It's built for the TV: it fits one screen at 720p and 1080p, the arrow keys on a remote jump between buttons, and the answers match the remote's red, green, yellow and blue buttons. No account needed.

**Play:** https://weatherpower.github.io/town-hunt/play.html
**Landing page:** https://weatherpower.github.io/town-hunt/

![The Town Hunt setup screen: a marquee sign, Big Earl the host, and buttons for packs and house rules](assets/setup.png)

It plays like a TV game show: buzzer buttons in the remote's colours, a letter board that flips to the answer, and **Big Earl**, the host, who reads out his opinion of your guesses (turn him off under House rules with **Hush**).

## How to play

1. Pick what you're hunting: **Towns** or **Railroads**.
2. Street View puts you on a real street, or beside a real railroad. Look around: drag to look, click the road to walk, read the signs. **New street** (or **Another spot** for railroads) moves you somewhere else with the same answer.
3. Each player secretly picks one of four answers. The flip-board reveal shows the real answer, who got it right and a map.

### What to hunt

- **Towns:** Red River Country, All Over Oklahoma, Coast to Coast and Around the World.
- **Railroads:**
  - *Red River Rails:* Southeast Oklahoma and Arkansas, 114 road crossings on 21 railroads: Kiamichi, CPKC, Union Pacific, BNSF, Texas Oklahoma & Eastern (with the De Queen & Eastern, which runs as the same railroad), Arkansas Southern, Arkansas-Oklahoma, Arkansas & Missouri, Missouri & Northern Arkansas, Arkansas Midland, Little Rock & Western and more. On Hard, the wrong answers are the railroads closest to the right one.
  - *Class I Mainlines:* BNSF, Union Pacific, CSX, Norfolk Southern, CPKC and CN, at depots and crossings where only that railroad runs.
  - *Short Lines & Scenic Trains:* Kiamichi, Arkansas & Missouri, Durango & Silverton, Cumbres & Toltec, Great Smoky Mountains, Alaska Railroad, Florida East Coast, Wheeling & Lake Erie, the Pikes Peak and Mount Washington cogs, and more.

### Modes

- **Head to Head:** 5, 10 or 15 rounds. Players alternate who picks first and guesses stay hidden until both are locked in.
  - A right answer is worth 100.
  - **Quick draw:** answer right within 10 seconds for +25.
  - **Hot streak:** three right in a row adds +25 a round.
  - **Double down:** once per game each. Twice the points if you're right, minus 100 if you're wrong.
  - **Train Robbery / Highway Robbery:** surprise rounds where, if only one of you gets it right, you steal 50 points from the other.
  - The final round counts double.
- **Road Trip:** team up and pick together. Every wrong answer is a flat tire and three flats ends the trip, but every 5 right answers you hit a gas station for a fresh spare (or an extra hint if your tires are full). The game tracks how many you clear and the miles you drive, and keeps your best trip for each pack.

### Extras

- **Auto pick** spins a roulette across the answers and locks one in. **Surprise me** does the same for the game settings.
- **Shot clock** (30s or 60s) auto-picks when time runs out.
- **Twist rounds** are worth +50: Foggy Morning, Night Drive, Upside Down, Rearview Mirror, Old Postcard, Tunnel Vision, Seasick and Speed Round (15 seconds a pick).
- **50/50 lifeline:** once per game, only when you're picking second.
- **Hint:** shows the state or country.
  - Head to Head: it halves that round's points.
  - Road Trip: you get 3 per trip.
- Railroad rounds ring a crossing bell while loading and blow a horn when someone gets it right.
- End-of-game **awards**, a title for each player (from *Lost Since the Driveway* to *Human GPS*), and an **all-time head-to-head record**, saved in your browser.

### Controls

| TV remote | Keyboard | Action |
| --- | --- | --- |
| Red / Green / Yellow / Blue | `1`–`4` | Pick an answer |
| Arrows + OK | Arrows + Enter | Move to the nearest button and press it |
| Back | `Esc` | Pause (and quit to the menu) |
| | `A` | Auto pick |
| | `D` | Double down |
| | `H` | Hint |
| | `L` | 50/50 lifeline |
| | `N` | New street / another spot |
| | `Q` / `E` | Turn left / right |
| | `M` | Sound on/off |
| | `F` | Full screen |

## Run it yourself

The whole game is one file, [`play.html`](play.html), with no build step and no server. Download it and double-click, or open the hosted version. The computer needs to be online for Street View.

To host your own copy, fork this repo and turn on **GitHub Pages** (Settings → Pages → deploy from the `main` branch, root folder).

## Add towns and railroad spots

Towns live in the `PACKS` table near the top of the script in `play.html`:

```js
["Mount Pleasant", "TX", 33.1568, -94.9683, ["Mt Pleasant"]]
//  name           state  lat      lng       aliases (optional)
```

- The game picks random spots within `spread` meters of those coordinates.
- It only uses a spot when Google's address for it contains the town name or one of the aliases.

Railroad spots live in `RAIL_PACKS`, and each railroad's name and reveal fact in `RAILROADS`:

```js
["KRR", "Hugo", "OK", 34.0107, -95.5097]
// railroad, town, state, lat, lng of the tracks
```

- Put the coordinates on the tracks at a depot or crossing where only that railroad runs. The game finds the nearest panorama and turns the camera to face that point.

After editing, check that everything has Street View coverage (needs Node 18 or later):

```bash
node tools/check-towns.mjs              # every pack
node tools/check-towns.mjs redriver     # one pack
node tools/check-towns.mjs shortline    # one railroad pack
```

A town that fails usually needs better downtown coordinates, or an alias that matches how Google spells the town in its addresses.

## How it works

- Panoramas show through Google's keyless Street View embed (`google.com/maps/embed`).
- Google's address card in the corner would give the answer away, so the scoreboard covers it. On the Upside Down and Rearview Mirror twists, a second panel covers the corner the card moves to.
- To find a panorama, the game calls the same `SingleImageSearch` lookup Google Maps uses itself. It only keeps official Google car imagery.

## Disclaimer

Town Hunt is not affiliated with or endorsed by Google or any railroad. Railroad names are used only to identify them. Street View imagery and maps are © Google and shown through Google's own embeds. The panorama lookup isn't an official, documented API, so it could change or stop working. If it breaks, the game shows a "Can't reach Google Street View" message.

## License

[MIT](LICENSE)
