// bjornbaret-rakna – räknar hur mycket förskoleläget används.
// POST /        "Liten/letters" → lägger till 1 för dagen (svensk tid), nivån och spelet.
// GET  /?k=...  → sidan med siffrorna (nyckeln är hemligheten STATS_KEY).
// Sparar bara antal. Ingen IP-adress, inget enhets-id, inga kakor.
const LEVELS = ['Liten', 'Mellan', 'Stor'];
const GAMES = { letters: 'Bokstäver', words: 'Skriv ord', read: 'Meningar', math: 'Matte' };
const ORIGIN = 'https://vg1414.github.io';
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Stockholm' });

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (req.method === 'POST') {
      if (req.headers.get('Origin') !== ORIGIN) return new Response(null, { status: 403 });
      if (Number(req.headers.get('Content-Length') || 0) > 40) return new Response(null, { status: 413 });
      const [level, game] = (await req.text()).split('/');
      const open = level === 'app' && game === 'open';
      if (!open && !(LEVELS.includes(level) && Object.hasOwn(GAMES, game))) return new Response(null, { status: 400 });
      await env.DB.prepare('INSERT INTO n(day,level,game,n) VALUES(?,?,?,1) ON CONFLICT(day,level,game) DO UPDATE SET n=n+1')
        .bind(today(), level, game).run();
      return new Response(null, { status: 204, headers: { 'Access-Control-Allow-Origin': ORIGIN } });
    }
    if (req.method !== 'GET' || !env.STATS_KEY || url.searchParams.get('k') !== env.STATS_KEY) return new Response('Hittades inte', { status: 404 });
    const { results } = await env.DB.prepare('SELECT day,level,game,n FROM n ORDER BY day DESC LIMIT 1300').all();
    return new Response(page(results), { headers: { 'Content-Type': 'text/html;charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' } });
  },
};

function page(rows) {
  const from = new Date(Date.parse(today()) - 29 * 864e5).toISOString().slice(0, 10);
  const recent = rows.filter(r => r.day >= from);
  const sum = f => recent.filter(f).reduce((a, r) => a + r.n, 0);
  const play = r => r.level !== 'app';
  const days = [...new Set(recent.map(r => r.day))];
  const name = d => new Date(d + 'T12:00:00Z').toLocaleDateString('sv-SE', { weekday: 'short', day: 'numeric', month: 'short' });
  const list = days.map(d => `<tr><td>${name(d)}</td><td>${sum(r => r.day === d && !play(r))}</td><td>${sum(r => r.day === d && play(r))}</td></tr>`).join('');
  const grid = Object.keys(GAMES).map(g => `<tr><td>${GAMES[g]}</td>${LEVELS.map(l => `<td>${sum(r => r.game === g && r.level === l) || '–'}</td>`).join('')}</tr>`).join('');
  return `<!DOCTYPE html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Björnbäret – användning</title>
<style>:root{--bg:#f6f2f8;--kort:#fff;--text:#2f2140;--svag:#7c7189;--linje:#ebe4f0;--lila:#6b4a9c}
*{box-sizing:border-box}body{margin:0;padding:28px 16px 40px;background:var(--bg);color:var(--text);font:16px/1.5 system-ui,sans-serif}
main{max-width:520px;margin:auto}h1{font-size:1.5rem;margin:0}h2{font-size:1rem;margin:0 0 6px}p{margin:2px 0 18px;color:var(--svag)}
section{background:var(--kort);border-radius:18px;padding:16px 18px;margin-bottom:14px;box-shadow:0 1px 2px #2f214014,0 8px 24px #2f21400d}
.tal{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tal b{display:block;font-size:1.8rem;line-height:1.15;color:var(--lila)}.tal span{color:var(--svag);font-size:.85rem}
table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th{font-weight:500;color:var(--svag);font-size:.85rem}td,th{text-align:right;padding:7px 0;border-top:1px solid var(--linje)}tr:first-child th{border:0}td:first-child,th:first-child{text-align:left}
footer{text-align:center;color:var(--svag);font-size:.75rem;opacity:.7;margin-top:22px}</style>
<main><h1>Björnbäret</h1><p>Senaste 30 dagarna</p>
<section class="tal"><div><b>${sum(r => !play(r))}</b><span>öppningar</span></div><div><b>${sum(play)}</b><span>startade spel</span></div><div><b>${days.length}</b><span>dagar med användning</span></div></section>
<section><h2>Startade spel per nivå</h2><table><tr><th></th>${LEVELS.map(l => `<th>${l}</th>`).join('')}</tr>${grid}</table></section>
<section><h2>Dag för dag</h2>${list ? `<table><tr><th>Dag</th><th>Öppningar</th><th>Spel</th></tr>${list}</table>` : '<p style="margin:0">Inget räknat än.</p>'}</section>
<footer>Made by: David Hefner</footer></main></html>`;
}
