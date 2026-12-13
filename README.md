# Warung Tengah Malam

A midnight street-food cooking game for the browser. Serve 12 orders in a
3-minute shift: build each dish from 9 ingredient bowls on the counter and
serve it before the customer's patience bar runs out.

![Warung Tengah Malam cover](screenshots/1-cover.jpg)

## How to play

- Press **Enter** or click **MULAI SHIFT** to start.
- **Click a bowl** (or press **1–9**) to put an ingredient on the plate.
- Every dish is exactly **3 ingredients**. When the plate matches an order,
  **click the plate / serve button** or press **Space** to serve it.
- A wrong combination is tossed and resets your streak. Each order has a
  patience bar of about 30 seconds; a customer who waits too long leaves.
- Streaks multiply tips: 3 serves in a row pays ×2, 5 in a row pays ×3, and
  fast serves earn a patience bonus on top of the base pay of 10.
- Press **R** on the end screen to play again.

The menu is 5 dishes: Nasi Goreng, Mie Ayam, Sate Ayam, Es Teh, and Mie
Goreng. Cook Pendekar Wajan serves three regulars — Pak RT, Mbak Sari, and
Bang Jago.

| Title | Playing | End of shift |
| --- | --- | --- |
| ![Title screen](screenshots/2-title.jpg) | ![Gameplay](screenshots/3-play.jpg) | ![End screen](screenshots/4-end.jpg) |

## Run locally

No build step and no network access are needed; the game is static files in
`game/`, with Three.js vendored locally.

```sh
node serve.ts
# or: python3 -m http.server 8080 --directory game
```

Then open <http://localhost:8080>. `serve.ts` uses only the Node standard
library (Node 22 or newer).

## Contest result

Built for the make.fun bounty **"Make the best cooking game"**. This is the
version that was judged. It finished on **25 November 2026** in **652nd
place**, with a score of **61.22%** and **$0** in prizes. It did not win;
this repository is an honest archive of the finished entry.

## License

MIT — see [LICENSE](LICENSE). The vendored Three.js library is also MIT;
see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
