# ABC & 123 – Alice, Lily & Bo

En läs-, skriv- och räkneapp för barn, byggd som en PWA som körs i liggande läge på surfplattor (främst Android). Alice, Lily och Bo väljer sin profil och övar bokstäver, ord, meningar och matte via interaktiva spel.

**Live:** https://vg1414.github.io/AliceLily/

**Förskolan Björnbäret:** https://vg1414.github.io/AliceLily/forskola/

## Förskoleläge (Björnbäret)

En egen adress för Lilys förskola (barn 4–6 år). Den skickar vidare till `index.html?forskola`, och `content.js` känner av `?forskola` och byter då:

- Alice, Lily och Bo mot tre nivåknappar: **🐣 Liten (4 år)**, **🐰 Mellan (5 år)** och **🐻 Stor (6 år)**. Inga namn eller födelsedagar, och inga barnuppgifter sparas någonstans
- Hälsningen blir "Hej kompis!" (Karin säger "Hej hej!") och inga födelsedagar firas
- Appen heter **Björnbäret** när den läggs till på hemskärmen (`forskola/manifest.json`)
- Temabytet behåller förskoleläget. Alla fyra teman fungerar

**Nivå 4 (Liten)** finns bara i förskoleläget: ord med tre bokstäver som låter som de stavas (inga sje-/tje-ljud, inga dubbelbokstäver), ordet svagt i rutorna tills tre ord i rad blivit rätt, bokstavsspel med tre knappar och färre bokstäver, plus upp till 5 med tre svar, och inget meningsspel. Mellan och Stor använder nivå 5 och 6. Hemmaversionen påverkas inte.

**På iPad:** öppna länken i Safari → Dela → *Lägg till på hemskärmen*. Då öppnas appen utan adressfält. Safari kan inte låsa skärmen liggande, så hålls plattan stående visas "Vänd plattan!".

## Räknaren (förskoleläget)

När förskoleläget öppnas eller ett spel startas skickas till exempel `Liten/math` till Workern `bjornbaret-rakna` (Cloudflare, koden i `worker/`), som lägger till 1 i en D1-tabell per dag, nivå och spel. Inga namn, enhets-id, IP-adresser eller kakor sparas. Utan nät räknas inget, och hemmaversionen räknas aldrig.

- **Se siffrorna:** `https://bjornbaret-rakna.davhef.workers.dev/?k=<nyckel>` (nyckeln ligger i `~/.config/hemmaserver/bjornbaret-statistik.key` på Pi:n)
- **Räkna inte en egen enhet:** öppna `index.html?forskola&raknainte` en gång på den
- **Driftsätt:** `cd worker && npx wrangler@4 deploy --config wrangler.toml`

## Teman

Välj tema längst ner på förstasidan. Valet sparas på enheten (i webbläsaren), så varje surfplatta öppnar sitt eget senast valda tema.

- **Björnbäret** (`bjorn.html`) – solig glänta med björn, björnbärsbuske och korg. Finns bara i förskoleläget och är förvalt där. Varje löst uppgift ger ett bär, tio bär ger björnkalas (på mobil syns bären bara i raden uppe till höger)
- **Klassisk** (`index.html`) – natthimmel med norrsken, stjärnor och glaskort
- **Papper** (`paper.html`) – papperscollage-diorama med djupeffekt, dag/natt-läge och saker att trycka på i landskapet
- **Squishy** (`clay.html`) – mjuka lekdegsknappar och lerfigurer med ansikten
- **Turbo** (`turbo.html`) – tecknad leksaksstad med roboten Robbo, polisbilar, racerbilar, brandbil, monstertruck, helikopter, T-rex, brontosaurus och vulkan. Allt går att trycka på (siren, tuta, vrål, vulkanutbrott). Molnen regnar (ibland med blixt och åska) och solen blir en sovande måne så att staden får natt med stjärnor och tända fönster. Poängen är ett batteri som laddas och vid rätt svar susar ett fordon förbi

## Funktioner

- **Profilval** – Alice, Lily och Bo har egna profiler. Födelsedagarna fylls i under "?" en gång per enhet och sparas bara där, aldrig i koden. Svårighetsnivån följer åldern automatiskt (utan datum: Alice nivå 6, Lily och Bo nivå 5)
- **Upplästa menyer** – Karin säger spelets namn när man trycker på det
- **Bokstäver** – lyssna och hitta rätt bokstav. Knappen **🔤 Namn / 🗣️ Ljud** under bokstaven väljer om rösten säger bokstavens namn ("be") eller ljud ("bbb"). Valet sparas per barn och gäller även när man trycker på bokstäver i ord- och meningsspelet på nivå 5
- **Göm bokstaven** – knappen 🙈 Göm döljer bokstaven så att barnet måste lyssna. Sparas per barn
- **Hjälp vid fel** – mjukt ljud, och efter två fel gungar rätt knapp
- **Filmen "Så här gör du"** – en hand visar första uppgiften, sedan gör barnet den själv. Hemma en gång per barn, spel och nivå, i förskoleläget en gång per dag. "?" visar den igen, ett tryck hoppar över (`film()` i `content.js`)
- **Pratande figur** – munnen rör sig när rösten hörs, tryck på figuren för att lyssna igen (`talkFigure()`; i Björnbäret är det björnen, som inte läser upp)
- **Bilden reagerar på rätt ord** – bilen kör, båten guppar. Nya ord får en rörelse i `WORD_MOVE` i `content.js`, annars hoppar bilden
- **Skriv ord** – stava ord med bilder som ledtråd
- **Meningar** – skriv av meningar, eller dölj texten och skriv efter uppläsningen (diktamen, nivå 6)
- **Matte** – plus och minus (upp till 10 eller 20), gånger och "hur många fattas?"
- **Poängsystem** – stjärnor/poäng per spelomgång, firande vid var tionde poäng
- **Röst** – inspelade ljud med rösten Karin (ElevenLabs) för hälsningar, bokstäver, ord, meningar och tal. Saknas ett ljud pratar webbläsarens svenska röst i stället. Roboten Robbo i Turbo har kvar sin robotröst
- **Offline** – service worker cachar appen
- **Mobil** – på telefoner i liggande läge krymps skärmen automatiskt när den annars inte får plats (`content.js`)
- **"?" längst ner** – visar vem som gjort appen ("Skapad av: David Hefner") och var rösten kommer ifrån

## Innehåll

Alla ord, meningar och mattetal finns i `content.js` och delas av alla teman. Ändra där för att lägga till eller byta ut uppgifter.

## Rösten (Karin från ElevenLabs)

Allt appen säger finns som små mp3-filer i `audio/` (~2,3 MB, 249 fraser). `audio/voices.js` listar vilka som finns och `speakText` i `content.js` spelar dem – saknas ett ljud pratar webbläsaren i stället. Mattetal byggs av så stora bitar som möjligt så att tonfallet blir naturligt: "7 plus 5 är lika med 12" spelas som "sju plus" → "fem" → "är lika med tolv". Nästa bit laddas medan den förra spelas, så det blir inga pauser emellan.

Gratisnivån hos ElevenLabs får inte använda Karin via API, så ljuden görs för hand på webbplatsen och hämtas sedan från historiken:

1. `node tools/voice.js` – skapar checklistan `tools/fraser.html`. Klicka på en fras för att kopiera den, eller på **📋 Kopiera alla som saknas** för att få en hel grupp med `[lång paus]` mellan fraserna
2. På elevenlabs.io → *Text till tal*: rösten **Karin**, modellen **Eleven v4**, språk **Svenska**. Klistra in och generera
3. `node tools/voice.js` igen – hämtar ljuden, klipper isär satser i de långa pauserna, klipper bort tystnad i början och slutet (ffmpeg) och uppdaterar `audio/voices.js`

Den senast genererade versionen av en fras vinner alltid, så det går att göra om enstaka fraser. API-nyckeln ligger i `elevenlabs.env` (laddas aldrig upp, se `.gitignore`) och behöver behörigheten *Historik – läs*. ffmpeg behövs för att klippa (sökvägen står i `tools/voice.js`, eller sätt miljövariabeln `FFMPEG`).

Ord som uttalas fel får en specialstavning i `content.js` (`VOICE_SPELL`, `VOICE_LETTERS`, `VOICE_SOUNDS`). I `tools/voice.js` finns `TRIM` (behåll bara början av ett ljud), `VERSION2` (använd ElevenLabs andra variant) och `EXTRACT` (klipp ut ett ord ur ett annat ljud – t.ex. KO ur "Se en ko."). Lägger man till ord eller meningar i `content.js` dyker de upp i checklistan automatiskt.

## Teknik

- Vanilla HTML/CSS/JavaScript – inga ramverk
- Inspelade mp3-ljud (ElevenLabs) med Web Speech API som reserv, Web Audio API (ljudeffekter)
- Typsnitten Fredoka, Nunito och Lilita One ligger i `fonts/` (inga anrop till Google)
- PWA med manifest och service worker, låst till liggande läge. På plattor går appen till helskärm och låser skärmen liggande vid första trycket, och hålls plattan stående visas en "Vänd plattan!"-skylt (koden finns i `content.js`)
