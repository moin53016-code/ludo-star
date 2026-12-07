# Ludo Arena — offline-first React prototype

Original artwork and branding, inspired by digital Ludo games. No third-party game assets. This is a playable first version, not a feature-identical clone of Ludo STAR.

## Run on Windows / VS Code

1. Install Node.js 20 or newer.
2. Extract the ZIP and open the `ludo-arena` folder in VS Code.
3. In the terminal run `npm start`. No `npm install` is needed: React and ReactDOM are bundled locally. The server listens on port 3000.
4. Open http://localhost:3000/ to play and http://localhost:3000/admin for the separate facilitator dashboard.
5. Run `npm test` for the engine and API tests.

## Play and pair

- Choose 2, 4 or 6 players, human/AI opponents, team format and mode. Standard matches are local pass-and-play and use random dice.
- For an agreed facilitated match, enable the dice-control option and confirm that all participants agree. Start the game and expand **Facilitator pairing details**. Open `/admin` from the same server on the second device. Enter the session ID and facilitator key (or copy the pairing link). Keep this key private.
- Select one of six values for an individual player. Only that player's next connected roll consumes the selected value. Clearing an override restores random dice. Controlled rolls are explicitly identified in the game and roll history. No wagers or real-money features.
- If the backend is unreachable, gameplay continues with local random dice after a short timeout. Unconsumed commands can remain queued on the server until reconnection; clear them or create a new session if desired. In-flight commands can be consumed at the server even if a network failure prevents receipt. Do not use this experimental system for competitive or wagered matches.

## Two devices and installation

On the same Wi-Fi/hotspot, use `ipconfig` in Windows and find the computer's IPv4 address. With your firewall allowing TCP port 3000 on the private network, open `http://<PC-IP>:3000/` on the play device and `http://<PC-IP>:3000/admin` on the controller. Keep the PC/server running. Internet is not required for LAN communication, but the local network must be active. A plain LAN HTTP URL is not a secure context, so full offline PWA caching/installation may be unavailable there.

For remote access from different locations, deploy this Node server to a long-running host with HTTPS and Web service startup command `npm start`. It serves two distinct interfaces, `/` and `/admin`, sharing the API. Port is configurable through `PORT`. This version is not a Vercel static-only deployment. In a production HTTPS browser, open the game once online until the service worker has cached the assets, then install via browser menu → Install app / Add to Home Screen (availability depends on platform). Offline play works while the stored app and saved game remain available. On localhost, service workers can also be tested. The admin dashboard must reach the backend to manage live sessions.

## Implemented mode rules (original variants)

| Mode | Rules |
| --- | --- |
| Classic | Four tokens home to win; six opens a token; capture/finish/six bonus rolls, safe squares, exact finish, third consecutive six forfeits turn. |
| Arrow | Classic with four-square forward boosts on arrow squares. |
| Blitz | Two tokens start on the track, arrow boosts, first token home per teammate wins. |
| Master | Classic with capture required before entering the home lane; rival double-token blockades. |

2 players use opposite seats, 4 use the cross board, 6 use a custom radial board. Team formats: 2v2, 3v3, 2v2v2. Teammates cannot capture each other. All team members must meet the mode win condition.

## Architecture and limitations

- `public/game.mjs`: React game screens; `public/board.mjs`: SVG board; `public/engine.mjs`: pure game rules; `public/admin.mjs`: separate control UI; `public/net.mjs`: HTTP API; `public/sw.js`: game app cache; `server.mjs`: Node HTTP session API.
- Uses locally available React 16 UMD, JavaScript ES modules, CSS, SVG, localStorage and Node's built-in HTTP module instead of the proposed TypeScript/Vite/PixiJS/Socket.IO stack. This permits a dependency-free startup and local automated testing despite registry access being unavailable. The old React runtime should be upgraded before production.
- Server session state is in memory and expires after 24 hours or on restart. The game itself is saved locally. No PostgreSQL, account system, global admin list, or multi-instance deployment; one active session is paired by a private capability key. The dashboard polls for live state; rolls request the next override on demand.
- The commercial game's exact rule parity, 3D effects, asset collection, shop, coins/gems, voice/chat, clubs, tournaments, ranked matchmaking, and online social features are not implemented. Mode rules are documented custom variants, not an exact reproduction. No production security review, mobile-device testing or deployment has been completed.
- Tests cover player/team setup, core rules, AI legal moves, and one-shot control authorization/consumption. A browser end-to-end test was attempted but the environment blocked navigation to localhost; browser/PWA experience remains unverified.
