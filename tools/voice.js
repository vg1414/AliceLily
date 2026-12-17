// Hämtar Karins röstljud från din ElevenLabs-historik och lägger dem i audio/.
//
// Så funkar det:
//  1. Du genererar fraserna på elevenlabs.io (Text till tal, rösten Karin) – en i taget.
//  2. Kör:  node tools/voice.js
//     Skriptet läser din historik, letar upp varje fras via texten och laddar ner ljudet.
//     Har du gjort samma fras flera gånger används den senaste.
//  3. Skriptet skriver audio/voices.js (listan appen använder) och tools/fraser.html
//     (checklistan med vad som är klart och vad som saknas).
//
// Nyckeln läses från elevenlabs.env och behöver behörigheten "Historik – läs".
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const audioDir = path.join(root, 'audio');
const VOICE_ID = '2z4pujvcLHrr5ilDhLnD'; // Karin
const MODEL = 'eleven_v4';              // bara ljud från den här modellen används
// Ljud som ska klippas: filnamn → hur stor del av början som behålls (0.5 = första halvan)
const TRIM = { aa: 0.5 };               // Å – konstigt ljud på slutet
// ffmpeg klipper bort tystnaden i början och slutet av varje ljud (annars blir mattetal,
// som spelas som flera bitar i följd, långsamma). Saknas ffmpeg hoppas steget över.
// Letar i ordning: miljövariabeln FFMPEG, Davids dator (Windows), Pi:n (/usr/bin/ffmpeg).
const FFMPEG = [process.env.FFMPEG, 'C:/Users/David/Downloads/ffmpeg-5.1.2-essentials_build/ffmpeg-5.1.2-essentials_build/bin/ffmpeg.exe', '/usr/bin/ffmpeg']
  .find(f => f && fs.existsSync(f));
const trimmedFile = path.join(audioDir, 'trimmed.json'); // ljud som redan fått tystnaden bortklippt

// Ljud som klipps ut ur ett annat ljud i stället för att spelas in för sig:
// filnamn → [källfil, sekund där klippet börjar]. "ko" lät engelskt ensamt men bra i "Se en ko."
// (0,6 s = i pausen när munnen stängs före k:et)
const EXTRACT = { ko: ['se-en-ko', 0.6] };

// Ljud som är handgjorda och aldrig ska hämtas om eller klippas av skriptet.
// ljud-pppp = P-ljudet. "pppp", "p", "pö" och "puh" lät som f eller som bokstavsnamnet, så
// p-smällen klipptes i stället ut ur ordet "stopp" (ElevenLabs-historiken ncOyksuPRo2JyA7Oxy3E):
// 0,16 s från 0,593 s (strax efter pausen när läpparna stängs), +16,7 dB och uttoning sista 0,06 s.
// ljud-b = B-ljudet, utklippt ur Karins "bär" (audio/baer.mp3): 0,165 s från 0,01 s (surret, smällen
// och en gnutta ä), uttoning sista 0,02 s, +6,3 dB.
// ljud-k = K-ljudet, utklippt ur slutet av Karins "bok" (audio/bok.mp3): 0,17 s från 0,505 s
// (strax före smällen, efter pausen), uttoning sista 0,05 s, +9,2 dB.
// ljud-tttt = T-ljudet, utklippt ur slutet av Karins "katt" (audio/katt.mp3): 0,15 s från 0,415 s
// (strax före smällen, efter pausen), uttoning sista 0,05 s, +14,6 dB.
// o och ljud-ooo = O (namn och ljud låter likadant). Karins "o" (ElevenLabs-historiken
// UsMaCHSoSRsmvHuUC4CL, andra varianten) lät bättre än det gamla "ooo". Tystnad bortklippt.
// ljud-d = D-ljudet, utklippt ur början av Karins "delfin" (audio/delfin.mp3): 0,105 s från 0,01 s
// (surret, smällen och en gnutta e), uttoning sista 0,02 s, +3,6 dB.
// ljud-g = G-ljudet, utklippt ur slutet av Karins "ägg" (audio/aegg.mp3): 0,135 s från 0,315 s
// (strax före smällen), uttoning sista 0,04 s, +17,1 dB.
const MANUAL = new Set(['ljud-pppp', 'ljud-b', 'ljud-k', 'ljud-tttt', 'o', 'ljud-ooo', 'ljud-d', 'ljud-g']);

// Ljud där version 2 (den andra varianten ElevenLabs gör varje gång) lät bäst
const VERSION2 = {}; // (ljud-tttt låg här förut, men är nu handgjort – se MANUAL)

// Läs fraslistan från content.js – samma lista som appen använder
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'content.js'), 'utf8'), ctx);
const phrases = ctx.voicePhrases();
const norm = t => String(t).toLowerCase().replace(/[!?.,]/g, '').replace(/\s+/g, ' ').trim();

fs.mkdirSync(audioDir, { recursive: true });
const sourcesFile = path.join(audioDir, 'sources.json'); // vilken historikpost varje fil kom från
const trimmed = new Set(fs.existsSync(path.join(root, 'audio', 'trimmed.json')) ? JSON.parse(fs.readFileSync(path.join(root, 'audio', 'trimmed.json'), 'utf8')) : []);
const sources = fs.existsSync(sourcesFile) ? JSON.parse(fs.readFileSync(sourcesFile, 'utf8')) : {};

async function main() {
  const envFile = path.join(root, 'elevenlabs.env');
  const key = fs.existsSync(envFile) && (fs.readFileSync(envFile, 'utf8').match(/ELEVENLABS_API_KEY\s*=\s*(\S+)/) || [])[1];
  if (!key) console.log('Ingen nyckel i elevenlabs.env – hoppar över hämtningen, uppdaterar bara listorna.');
  else await download(key);
  writeOutputs();
}

async function download(key) {
  // Hämta hela historiken för Karin (nyast först)
  const items = []; let after = null;
  do {
    const url = `https://api.elevenlabs.io/v1/history?page_size=1000` + (after ? `&start_after_history_item_id=${after}` : '');
    const res = await fetch(url, { headers: { 'xi-api-key': key } });
    if (!res.ok) {
      const body = await res.text();
      if (body.includes('speech_history_read')) console.error('Nyckeln saknar behörigheten "Historik – läs". Slå på den under Utvecklare → API-nycklar.');
      else console.error(`Kunde inte läsa historiken (${res.status}): ${body}`);
      return;
    }
    const j = await res.json();
    items.push(...j.history);  // v4 sparar text och röst i "dialogue" i stället för "text"/"voice_id"
    after = j.has_more ? j.last_history_item_id : null;
  } while (after);
  items.sort((a, b) => b.date_unix - a.date_unix);
  const textOf = it => it.text || (it.dialogue || []).map(d => d.text).join(' ');
  const voiceOf = it => it.voice_id || ((it.dialogue || [])[0] || {}).voice_id;
  const mine = items.filter(it => it.model_id === MODEL && voiceOf(it) === VOICE_ID && textOf(it));
  const mine2 = items.filter(it => it.model_id === MODEL + '_exp' && voiceOf(it) === VOICE_ID && textOf(it));
  const byExact2 = {}; for (const it of mine2) { const t = textOf(it).trim(); if (!byExact2[t]) byExact2[t] = it; }

  // Para ihop historiken med fraserna via texten – den nyaste vinner
  // Exakt text först (så att "D" och "d" hålls isär), annars utan stora bokstäver och skiljetecken
  const byText = {}, byExact = {};
  for (const it of mine) {
    const t = textOf(it);
    if (!byExact[t.trim()]) byExact[t.trim()] = it;
    if (!byText[norm(t)]) byText[norm(t)] = it;
  }
  const normCount = {}; phrases.forEach(p => normCount[norm(p.say)] = (normCount[norm(p.say)] || 0) + 1);

  // Flera fraser i en generering: en fras per rad/stycke. Varje rad blir en egen kandidat
  // som klipps ut ur det långa ljudet (se cutBatch). Den nyaste – enskild eller i en sats – vinner.
  const inBatch = {};
  for (const it of mine) {
    const lines = textOf(it).split('\n').map(l => l.trim()).filter(l => l && !isTag(l));
    if (lines.length < 2) continue;
    lines.forEach((l, idx) => { if (!inBatch[l]) inBatch[l] = { it, idx, n: lines.length }; });
  }
  const batchAudio = {}; // historik-id → lista med utklippta bitar (hämtas en gång per sats)

  let fetched = 0;
  for (const p of phrases) {
    if (EXTRACT[p.key] || MANUAL.has(p.key)) continue; // görs i extractClips / handgjort
    let it = (VERSION2[p.key] && byExact2[p.say]) || byExact[p.say] || (normCount[norm(p.say)] === 1 ? byText[norm(p.say)] : null);
    const b = inBatch[p.say];
    const useBatch = b && (!it || b.it.date_unix > it.date_unix);
    if (useBatch) it = b.it;
    const src = it && it.history_item_id + (useBatch ? '#' + b.idx : '') + (TRIM[p.key] ? '@' + TRIM[p.key] : '');
    const file = path.join(audioDir, p.key + '.mp3');
    if (!it || (sources[p.key] === src && fs.existsSync(file))) continue;
    let buf;
    if (useBatch) {
      if (!(it.history_item_id in batchAudio)) batchAudio[it.history_item_id] = await cutBatch(key, it, b.n);
      const parts = batchAudio[it.history_item_id];
      if (!parts) continue;
      buf = parts[b.idx];
    } else {
      const res = await fetch(`https://api.elevenlabs.io/v1/history/${it.history_item_id}/audio`, { headers: { 'xi-api-key': key } });
      if (!res.ok) { console.error(`${p.say}: kunde inte hämtas (${res.status})`); continue; }
      buf = Buffer.from(await res.arrayBuffer());
    }
    buf = trimMp3(buf, TRIM[p.key] || 1); // tar alltid bort ID3-etiketten (~17 KB) och klipper vid behov
    fs.writeFileSync(file, buf);
    trimmed.delete(p.key); // ny fil → tystnaden ska klippas igen
    sources[p.key] = src;
    console.log(`  ✓ ${p.say}`);
    fetched++;
  }
  fs.writeFileSync(sourcesFile, JSON.stringify(sources, null, 1));
  const multi = new Set(mine.filter(it => textOf(it).includes('\n')).map(it => norm(textOf(it)))); // satser räknas inte
  const unknown = Object.keys(byText).filter(t => !phrases.some(p => norm(p.say) === t) && !multi.has(t));
  console.log(`\nHämtade ${fetched} nya ljud.`);
  if (unknown.length) console.log(`(${unknown.length} saker i historiken matchade ingen fras, t.ex. "${unknown[0]}" – kolla stavningen om det var meningen)`);
}

// Klipp isär ett ljud med flera fraser (en per rad).
// 1) ElevenLabs tidsstämplar (alignment) säger ungefär var varje rad slutar och nästa börjar.
// 2) ffmpeg letar upp alla pauser i ljudet.
// 3) Vid varje skarv väljs pausen som bäst överlappar området mellan raderna – inte den längsta
//    pausen, för Karin kan göra en längre tankepaus inne i en fras (t.ex. före "ett").
// Klippet läggs mitt i den valda pausen. Returnerar en mp3-buffer per fras, eller null.
async function cutBatch(key, it, n) {
  if (!FFMPEG) { console.error('ffmpeg behövs för att klippa isär flera fraser – hoppar över.'); return null; }
  const { execFileSync } = require('child_process');
  const head = { headers: { 'xi-api-key': key } };
  const res = await fetch(`https://api.elevenlabs.io/v1/history/${it.history_item_id}/audio`, head);
  const info = await (await fetch(`https://api.elevenlabs.io/v1/history/${it.history_item_id}`, head)).json();
  if (!res.ok) { console.error(`Satsen kunde inte hämtas (${res.status})`); return null; }
  const tmp = path.join(audioDir, '_sats.mp3');
  fs.writeFileSync(tmp, Buffer.from(await res.arrayBuffer()));
  const log = require('child_process').spawnSync(FFMPEG, ['-i', tmp, '-af', 'silencedetect=noise=-40dB:d=0.08', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const dur = +(log.match(/Duration: (\d+):(\d+):([\d.]+)/) || []).slice(1).reduce((s, v, i) => s + v * [3600, 60, 1][i], 0);
  const starts = [...log.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]);
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
  const gaps = starts.map((s, i) => ({ s, e: ends[i] ?? dur })).filter(g => g.s > 0.05 && g.e < dur - 0.05);

  // A) Med [lång paus] mellan raderna är skarvarna mycket längre (~0,7–1,1 s) än alla pauser inne
  //    i en fras (tt-ljud, tankepauser ≤ ~0,3 s). Finns exakt rätt antal långa pauser används de.
  const long = gaps.filter(g => g.e - g.s >= 0.45);
  let cuts;
  if (long.length === n - 1) cuts = long.map(g => (g.s + g.e) / 2);
  else {
    // B) Annars: tidsstämplarna (alignment) pekar ut ungefär var varje rad slutar och nästa börjar,
    //    och pausen som överlappar det området mest väljs.
    const al = info.alignments && info.alignments.alignment, lines = [];
    if (al) {
      let cur = null;
      al.characters.forEach((c, i) => {
        const t = al.character_start_times_seconds[i];
        if (c === '\n') { if (cur) { cur.end = t; lines.push(cur); cur = null; } return; }
        if (!cur) cur = { text: '', start: t, end: t };
        cur.text += c;
      });
      if (cur) lines.push(cur);
    }
    const real = lines.filter(l => l.text.trim() && !isTag(l.text.trim()));
    if (real.length === n) {
      cuts = real.slice(1).map((l, i) => {
        const a = real[i].end, b = l.start;
        let best = null, bestOv = 0;
        for (const g of gaps) {
          const ov = Math.min(g.e, b + 0.15) - Math.max(g.s, a - 0.15);
          if (ov > bestOv) { bestOv = ov; best = g; }
        }
        return best ? (best.s + best.e) / 2 : (a + b) / 2;
      });
      console.log(`  (satsen saknar tydliga långa pauser – klipper efter tidsstämplarna, lyssna gärna så att det blev rätt)`);
    } else {
      console.error(`  Satsen "${textOf0(it)}…" har ${n} rader men gick inte att dela – lägg [lång paus] mellan raderna.`);
      fs.unlinkSync(tmp); return null;
    }
  }
  const bounds = [0, ...cuts, dur], parts = [];
  for (let i = 0; i < n; i++) {
    const out = path.join(audioDir, `_sats${i}.mp3`);
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', tmp, '-ss', String(bounds[i]), '-to', String(bounds[i + 1]), '-ac', '1', '-b:a', '64k', out]);
    parts.push(fs.readFileSync(out)); fs.unlinkSync(out);
  }
  fs.unlinkSync(tmp);
  console.log(`  ✂ klippte isär en sats med ${n} fraser`);
  return parts;
}
const isTag = l => /^\[[^\]]*\]$/.test(l); // en rad som bara är en tagg, t.ex. [lång paus]
const textOf0 = it => (it.text || (it.dialogue || []).map(d => d.text).join(' ')).split('\n')[0];

// Klipp en mp3: behåll de första `keep` (0–1) av ljudramarna. En mp3 är en följd av små ramar
// (~26 ms var) som var och en börjar med ett sidhuvud som talar om hur lång ramen är.
function trimMp3(buf, keep) {
  let pos = 0;
  if (buf.slice(0, 3).toString() === 'ID3') pos = 10 + ((buf[6] << 21) | (buf[7] << 14) | (buf[8] << 7) | buf[9]);
  const start = pos, frames = [];
  const RATES = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], HZ = [44100, 48000, 32000];
  while (pos + 4 <= buf.length && buf[pos] === 0xff && (buf[pos + 1] & 0xe0) === 0xe0) {
    const kbps = RATES[buf[pos + 2] >> 4], hz = HZ[(buf[pos + 2] >> 2) & 3], pad = (buf[pos + 2] >> 1) & 1;
    if (!kbps || !hz) break;
    const len = Math.floor(144000 * kbps / hz) + pad;
    frames.push([pos, len]); pos += len;
  }
  if (!frames.length) return buf;
  const n = Math.max(1, Math.round(frames.length * keep)), end = frames[n - 1][0] + frames[n - 1][1];
  return buf.slice(start, end); // utan ID3-etiketten i början – den behövs inte för uppspelning
}

// Ta bort ID3-etiketten från filer som hämtats tidigare (gör inget med filer som redan saknar den)
// och städa bort ljud som inte längre finns i fraslistan (t.ex. efter en ändrad stavning)
function stripOld() {
  const keys = new Set(phrases.map(p => p.key + '.mp3'));
  for (const f of fs.readdirSync(audioDir)) if (f.endsWith('.mp3')) {
    const file = path.join(audioDir, f);
    if (!keys.has(f)) { fs.unlinkSync(file); delete sources[f.slice(0, -4)]; console.log(`  (tog bort gammal fil ${f})`); continue; }
    const buf = fs.readFileSync(file);
    if (buf.slice(0, 3).toString() === 'ID3') fs.writeFileSync(file, trimMp3(buf, 1));
  }
}

// Klipp tystnad: behåll 0,03 s före första ljudet och 0,08 s efter det sista.
// Tricket med areverse: silenceremove tar bara bort tystnad i början, så filen vänds,
// klipps i "början" (= slutet) och vänds tillbaka. Sparas som 64 kbit/s mono – räcker gott för tal.
function trimSilence() {
  if (!FFMPEG) { console.log('(ffmpeg saknas – tystnaden klipps inte)'); return; }
  const { execFileSync } = require('child_process');
  const af = 'silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.03,areverse,' +
             'silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.08,areverse';
  let n = 0;
  for (const p of phrases) {
    const file = path.join(audioDir, p.key + '.mp3'), tmp = file + '.tmp.mp3';
    if (trimmed.has(p.key) || MANUAL.has(p.key) || !fs.existsSync(file)) continue;
    try {
      execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', file, '-af', af, '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', '-id3v2_version', '0', tmp]);
      fs.renameSync(tmp, file); trimmed.add(p.key); n++;
    } catch (e) { console.error(`  kunde inte klippa tystnad i ${p.key}.mp3`); try { fs.unlinkSync(tmp); } catch (_) {} }
  }
  fs.writeFileSync(trimmedFile, JSON.stringify([...trimmed].sort()));
  if (n) console.log(`Klippte tystnad i ${n} ljud.`);
}

// Klipp ut ljud ur andra ljud (EXTRACT). Görs om när källfilen är nyare än den utklippta.
function extractClips() {
  if (!FFMPEG) return;
  const { execFileSync } = require('child_process');
  for (const [k, [from, start]] of Object.entries(EXTRACT)) {
    const src = path.join(audioDir, from + '.mp3'), out = path.join(audioDir, k + '.mp3');
    if (!fs.existsSync(src) || (fs.existsSync(out) && sources[k] === 'ur:' + from && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs)) continue;
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', src, '-ss', String(start), '-ac', '1', '-b:a', '64k', out]);
    sources[k] = 'ur:' + from; trimmed.delete(k);
    console.log(`  ✂ klippte ut ${k}.mp3 ur ${from}.mp3`);
  }
}

function writeOutputs() {
  stripOld();
  extractClips();
  trimSilence();
  fs.writeFileSync(sourcesFile, JSON.stringify(sources, null, 1));
  const done = phrases.filter(p => fs.existsSync(path.join(audioDir, p.key + '.mp3')));
  const files = {}; done.forEach(p => files[p.key] = 1);
  fs.writeFileSync(path.join(audioDir, 'voices.js'),
    '// Skapas automatiskt av tools/voice.js – ändra inte för hand.\n// Röstljud som finns inspelade (Karin, ElevenLabs).\nvar VOICE_FILES=' + JSON.stringify(files) + ';\n');

  // Checklistan
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let html = `<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Fraser att spela in</title>
<style>
body{font-family:system-ui,sans-serif;max-width:720px;margin:0 auto;padding:16px;background:#faf8ff;color:#222}
h1{font-size:1.4rem;margin:0 0 4px}.sub{color:#666;margin:0 0 16px;font-size:.95rem}
.bar{position:sticky;top:0;background:#faf8ff;padding:8px 0;z-index:2}.prog{height:10px;background:#e5e0f5;border-radius:5px;overflow:hidden}
.prog i{display:block;height:100%;background:#7c5cff}
h2{font-size:1.05rem;margin:22px 0 8px;color:#5b42c9}
.p{display:flex;align-items:center;gap:10px;padding:9px 12px;margin:5px 0;background:#fff;border:1px solid #e3def2;border-radius:10px;cursor:pointer;font-size:1.05rem}
.p:hover{border-color:#7c5cff}.p.done{opacity:.45;background:#f1fbf3;border-color:#bfe5c6}.p.done .say{text-decoration:line-through}
.p .st{width:1.4em;text-align:center}.p .say{flex:1;font-weight:600}.p .k{color:#999;font-size:.8rem}
.p.copied{outline:3px solid #7c5cff}
.all{margin:0 0 6px;padding:7px 12px;border-radius:8px;border:1px solid #7c5cff;background:#f1edff;color:#5b42c9;font-weight:600;cursor:pointer}
.all.copied{background:#7c5cff;color:#fff}.p.made:not(.done){background:#fffbe6;border-color:#f0dc8a}
label{font-size:.9rem;color:#444}
footer{margin:32px 0 8px;text-align:center;font-size:.75rem;color:#aaa}
</style>
<h1>Fraser att spela in med Karin</h1>
<p class="sub">Klicka på en fras → den kopieras. Klistra in i <b>Text till tal</b> på ElevenLabs och tryck <b>Generera</b>.
Kör sedan <code>node tools/voice.js</code> så hämtas ljuden. 🟡 = kopierad (troligen gjord), ✅ = finns i appen.</p>
<div class="bar"><div><b id="cnt"></b> &nbsp; <label><input type="checkbox" id="hide"> Dölj klara</label></div><div class="prog"><i id="pg"></i></div></div>
`;
  let group = '';
  for (const p of phrases) {
    if (p.group !== group) {
      group = p.group;
      const missing = phrases.filter(q => q.group === group && !files[q.key]).map(q => q.say);
      html += `<h2>${esc(group)}</h2>\n`;
      if (missing.length > 1) html += `<button class="all" data-all="${esc(missing.join('\n\n[lång paus]\n\n')).replace(/"/g, '&quot;')}">📋 Kopiera alla ${missing.length} som saknas (med paus emellan)</button>\n`;
    }
    const ok = !!files[p.key];
    html += `<div class="p${ok ? ' done' : ''}" data-say="${esc(p.say).replace(/"/g, '&quot;')}"><span class="st">${ok ? '✅' : '⬜'}</span><span class="say">${esc(p.say)}</span><span class="k">${p.key}.mp3</span></div>\n`;
  }
  html += `<footer>Made by: David Hefner</footer>
<script>
var all=document.querySelectorAll('.p'),done=document.querySelectorAll('.p.done').length;
document.getElementById('cnt').textContent=done+' av '+all.length+' klara';
document.getElementById('pg').style.width=(100*done/all.length)+'%';
var hide=document.getElementById('hide');
try{hide.checked=localStorage.getItem('hideDone')==='1'}catch(e){}
function apply(){all.forEach(function(el){if(el.classList.contains('done'))el.style.display=hide.checked?'none':''})}
hide.onchange=function(){try{localStorage.setItem('hideDone',hide.checked?'1':'0')}catch(e){}apply()};apply();
var made={};try{made=JSON.parse(localStorage.getItem('made')||'{}')}catch(e){}
all.forEach(function(el){if(made[el.dataset.say]&&!el.classList.contains('done')){el.classList.add('made');el.querySelector('.st').textContent='🟡'}});
document.querySelectorAll('.all').forEach(function(b){b.onclick=function(){
  navigator.clipboard.writeText(b.dataset.all);
  document.querySelectorAll('.copied').forEach(function(c){c.classList.remove('copied')});
  b.classList.add('copied');
}});
all.forEach(function(el){el.onclick=function(){
  navigator.clipboard.writeText(el.dataset.say);
  made[el.dataset.say]=1;try{localStorage.setItem('made',JSON.stringify(made))}catch(e){}
  if(!el.classList.contains('done')){el.classList.add('made');el.querySelector('.st').textContent='🟡'}
  document.querySelectorAll('.copied').forEach(function(c){c.classList.remove('copied')});
  el.classList.add('copied');
}});
</script>
</html>`;
  fs.writeFileSync(path.join(__dirname, 'fraser.html'), html);
  console.log(`${done.length} av ${phrases.length} fraser klara. Checklistan: tools/fraser.html`);
}

main();
