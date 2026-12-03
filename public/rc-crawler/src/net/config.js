// Where the multiplayer server lives. The game is static files, so the URL comes from (first match wins):
//   1. ?mp=wss://... on the game URL, honoured only when the portfolio frames the game on its own origin (it passes
//      NEXT_PUBLIC_RC_MULTIPLAYER_URL this way) or in local development. A link straight to the game with its own
//      ?mp= must not choose the server: that server's messages are shown in the page, so it would run on this origin.
//   2. window.RC_CONFIG.multiplayerUrl (set by a host page before the game loads)
//   3. ws://<this host>:2567 when the game is served from localhost (local development)
// No URL = multiplayer is shown as unavailable; single player is unaffected either way.
// The LiveKit voice URL is not configured here: the multiplayer server hands it out with each voice token.
const isLocal = () => /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.hostname.endsWith('.localhost');

function framedBySite() {
  try {
    return window.top !== window.self && window.top.location.origin === location.origin;
  } catch {
    return false; // a cross-origin parent: not the portfolio
  }
}

export function multiplayerUrl() {
  const q = new URLSearchParams(location.search).get('mp');
  if (q && /^wss?:\/\//.test(q) && (framedBySite() || isLocal())) return q;
  const w = window.RC_CONFIG?.multiplayerUrl;
  if (w) return w;
  if (isLocal()) return `ws://${location.hostname}:2567`;
  return '';
}

// 20 liveries: the "vehicle" each player picks (same SCX30 truck, different paint), also their colour in lists
export const LIVERIES = [
  ['Arctic White', 0xf1f1ee], ['Firecracker Red', 0xc8261e], ['Ocean Blue', 0x1f5fb8], ['Sarge Green', 0x56653a],
  ['Hellayella', 0xf2c21b], ['Punk Pink', 0xe0457b], ['Granite', 0x5e6166], ['Sting Teal', 0x14958f],
  ['Nacho Orange', 0xe8741c], ['Midnight', 0x23262b], ['Mojito Lime', 0x8cc63f], ['Gecko Purple', 0x6c3fa8],
  ['Sandstorm', 0xc9a66b], ['Hydro Cyan', 0x2db6e0], ['Copper', 0xa8592f], ['Ice Silver', 0xb8bec4],
  ['Rubicon Maroon', 0x6e1d24], ['Bikini Aqua', 0x4fc9b5], ['Sunset Coral', 0xf0765b], ['Black Ops', 0x121314],
];
export const liveryCss = (i) => '#' + (LIVERIES[i] || LIVERIES[0])[1].toString(16).padStart(6, '0');
