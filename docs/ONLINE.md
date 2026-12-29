# Online rooms

## Local development

Use Node 24, run `npm ci`, then run each line below in a separate terminal in the project root.

```sh
ORIGINS=http://127.0.0.1:4177,http://127.0.0.1:4178 ENABLE_PEER=1 npm run rooms
VITE_ROOM_SERVER=ws://127.0.0.1:8787/rooms npm run dev -- --host 127.0.0.1 --port 4177
VITE_PEER_SERVER=http://127.0.0.1:9000 npm run dev -- --host 127.0.0.1 --port 4178
```

Open `/spiel/#spielen` on port 4177 for the central service or 4178 for browser-hosted games. Use the same port for all participants. Use HTTPS on real phones. A QR code containing localhost works only on the same computer.

```sh
npm run typecheck:rooms
npm test
npx playwright install chromium
MODE=Turnier DROP=1 RELOAD=1 node scripts/check-rooms.mjs
ROOM_URL=http://127.0.0.1:4178/spiel/ RELOAD=1 node scripts/check-rooms.mjs
```

## Hosting

GitHub Pages serves static assets. With no environment variables the lobby uses public PeerJS signaling and its default ICE services. The host browser manages the game and must remain open. Reloading the host ends that room. WebRTC can disclose IP addresses to other players. New quick duels open a Classic room immediately. Existing #spielen/live links retain their original PeerJS protocol while the original host is still connected. To test compatibility set LEGACY_HOST_URL to a running pre-change host build and DUEL_URL to the updated client when running scripts/check-duel.mjs.

For a central service run `npm run rooms` under a supervised unprivileged user on one Node 24 host with all lockfile dependencies. Terminate TLS at a reverse proxy. Forward WebSocket upgrades at `/rooms` to loopback port 8787 with an idle timeout over 30 seconds. Set `ORIGINS=https://s0h0.github.io` or a comma-separated exact origin list. Health checks use `GET /health`. Configure rate limits at the edge per client, since behind a proxy the built-in limit of 90 attempts per minute applies to the proxy address. Build with `VITE_ROOM_SERVER=wss://games.example.org/rooms`. Use the corresponding GitHub Actions repository variable for Pages. This transport needs only HTTPS and WebSocket. A restart loses all rooms. Run a single instance until a shared state store is available.

For self-hosted WebRTC instead, leave VITE_ROOM_SERVER unset and set ENABLE_PEER=1 on the service. Proxy a dedicated HTTPS signaling origin including WebSocket upgrades to loopback port 9000. Set VITE_PEER_SERVER to that origin. Deploy coturn using [the example](../server/turnserver.conf.example) with real certificates, public address mapping if needed, an isolated network and egress rules blocking internal infrastructure. Allow UDP and TCP 3478, TLS 5349 and UDP relay ports 49160–49260. Supply a high-entropy static-auth-secret outside Git. Set the same TURN_SECRET and the relay hostname TURN_HOST on the Node process. Reverse proxy /ice to port 8787 and build with VITE_ICE_URL=https://games.example.org/ice. Verify relay-only connectivity on distinct networks before public use. Never put secrets into VITE variables. Credentials expire after an hour. Origin checks are not user authentication. Apply quotas and monitor relay usage before opening public access.

## Privacy and limitations

Rooms use random six-character invitation codes. Anyone with a code can request a seat. Share privately. The server sees addresses, avatar numbers, chosen or generated nicknames, answers and timestamps during play. Keep proxy access logs off or minimize retention. The browser stores a random seat credential in sessionStorage for rejoining on the same tab. No accounts, chat, tracking or public leaderboard. Confirmed answers stay hidden in other players' views until review. The synthetic quiz data ships in the app, so this is unsuitable for high-stakes exams. A disconnect pauses play after detection for up to five minutes per disconnected player. When the host expires, the room closes. If another player expires, the others return to the lobby.

Test on independent mobile networks, review children's privacy obligations, operating costs and TLS before enabling remote services. The public domain, DNS, certificates and production host are operator resources.

For a configured WebRTC relay, start two isolated Chromium profiles with `ROOM_URL=https://your-test-origin.example/spiel/ RELAY_ONLY=1 node scripts/check-rooms.mjs`. The test forces relay-only ICE, requires a relay candidate in each browser, plays five rounds and starts a rematch. Use a test deployment and disposable room. DROP=1 tests interruption on the central WebSocket transport only.

## Joining and reconnecting

The room link contains only the origin, path and room fragment. Both entry points accept a six-character code, a grouped or lowercase code, and a pasted room invitation. The app extracts the code locally, without following an external URL. The host advertises a peer room only after signaling registration. All modes support up to twelve participants including the host. Turnier requires at least three, all other modes at least two.

Creating or joining a room retries transient failures for up to three minutes. The deadline applies across attempts. After a successful connection the seat recovery window is five minutes. Invitation service outages alone do not expire an open browser host. The game clock and disconnect detection intervals are unchanged. Refresh both sides before creating a room with protocol revision 4.

A guest checks the actual data channel before enabling readiness and on foreground return. After a successful round trip, another ping follows five seconds later. Eight seconds without a reply triggers a reconnect. The host drops a silent guest after 14 seconds so normal pause and seat recovery can run. Time can elapse before detection, especially in Blitz. Browser suspension can delay timers. Keep both tabs visible. A foreground or online event accelerates a pending retry. No new service is used. Reopening the guest view after a brief interruption reuses the seat credential. The host keeps the original PeerJS identity while reconnecting. Temporary loss of signaling prevents new invitations but established WebRTC channels can still carry gameplay. Loss of a player's actual data connection pauses the shared clock. A browser host must keep the original page open. Refreshing it destroys the local room. A WebSocket room service is the deployment option for networks where direct peer connections fail.

For a reproducible browser test with the local signaling service above, run
`SIGNAL_DROP=1 MODE=Blitz ROOM_URL=http://127.0.0.1:4178/spiel/ node scripts/check-rooms.mjs`.
This closes the signaling socket immediately before a guest joins and again in a timed round. The host must still be able to answer. The script checks progress before reveal, results and rematch.

## Connection log
Open `/spiel/#spielen/raum/debug` on both devices, create a room and enter its code on the other phone. “Zum Protokoll” jumps to the log. On other room links expand “Verbindungsdiagnose” below the room. Keep each page open. Save both logs before reloading. The last 2,000 events in this tab are available. An omission count identifies a truncated log. It contains UTC times, browser family and major version, pool version, role, attempts, signaling, candidate types, channel lifecycle, room acknowledgement and snapshot counts. It excludes payloads, names, credentials, codes, URLs, SDP and IP addresses. No telemetry endpoint is used.

A missing peer before an incoming offer points to room visibility or signaling. A received offer with no data channel and failed ICE points to network traversal. A rejected handshake or invalid snapshot after a channel opens points to room state or incompatible clients. A failed candidate alone does not imply the connection failed. Run `MISSING=1 ROOM_URL=http://127.0.0.1:4178/spiel/ node scripts/check-diagnostics.mjs` with the local signaling setup for successful and missing-room cases.

## Twelve seats and classroom preparation

All public rooms include the host in the twelve seats. New room handshakes carry a room protocol revision alongside the exercise digest. If either side has a pre-upgrade tab, reload both pages and create a fresh invitation. The older two-person live links use a separate protocol.

The public client and server select the public policy. Only tests instantiate the classroom policy for 30 seats. No invitation, setting or query parameter changes that policy. The tests exercise admission, capacity, seat recovery, snapshot validation and large results with 30 synthetic clients in the room authority. PeerJS JSON has a 16,300-byte message ceiling. Large states use ordered, bounded fragments on a reliable channel, then pass through normal validation. A real classroom rollout should use a managed WebSocket service so a teacher's phone does not relay 29 streams. Load-test simultaneous answers, reconnect bursts behind one school IP, backpressure and multiple classes before enabling that policy on both ends. Test this deployment with real school networks.

Run `ROOM_URL=http://127.0.0.1:4178/spiel/ node scripts/check-group.mjs` to test 12 profiles, seat 13, a returning guest, five rounds, the leaderboard and a rematch. Use port 4177 for the central transport.

[Live-Prüfung, Fehlerberichte und Reparatur](MONITORING.md) ergänzen die lokale Diagnose. Ohne eingerichteten Empfänger bleibt der Geräteversand deaktiviert.

## Mobilen Beitritt prüfen

Eine bereits angemeldete WebRTC-Spielleitung versucht bei Verlust der Vermittlung die Anmeldung ohne feste Ablauffrist erneut. Im Hintergrund kann das Handy diese Versuche aussetzen. Nach dem Teilen also gleich ins Spiel zurückkehren. Ein geschlossener oder vom Betriebssystem entladener Gastgeber-Tab verliert weiterhin seinen lokalen Raum. Gastfristen und Spieluhren laufen unabhängig davon.

Bei der Standardkonfiguration versucht der Browser die vorhandenen PeerJS-TURN-Adressen auch über TCP. Eigene ICE-Konfigurationen bleiben unverändert. Ein Fehler 701 allein zeigt keine gescheiterte Partie. Wenn nach dem Angebot der Kanal scheitert oder 20 Sekunden lang nicht öffnet, erscheint eine zeitlich begrenzte Hilfe. Ein erfolgreicher Weg über ein Relay ist erst durch einen ausgewählten Pfad mit relay belegt. Für Netze, die diese Wege blockieren, bleibt ein eigener WebSocket-Dienst oder TURN mit TLS auf Port 443 erforderlich.
