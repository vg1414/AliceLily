# Ändringslogg

## 2026-12-24
- Björnbäret-temat: filmen "Så här gör du". En hand visar första uppgiften (lyssna, räkna, tryck rätt), sedan gör barnet samma sak själv. En gång per dag för varje spel och nivå, och när man trycker på den nya "?"-knappen. Ett tryck hoppar över
- Björnen rör munnen när Karin pratar
- Bilden reagerar när ordet blir rätt: bilen kör, båten guppar, ögat blinkar (alla ord på alla nivåer)
- Alla teman, även hemma: filmen "Så här gör du", "?"-knappen och bilderna som rör sig vid rätt ord. Hemma visas filmen en enda gång per barn, spel och nivå
- Ny pratande figur i spelens överkant: stjärna (Klassisk), kanin (Papper), lerfigur (Squishy) och Robbo (Turbo). Munnen rör sig när rösten hörs, och ett tryck läser upp uppgiften igen
- Service worker v14

## 2026-12-22
- Födelsedagarna är borttagna ur koden. De fylls i en gång per enhet under "?" och sparas bara där (visas inte i förskoleläget)
- Rättat: rösten fortsatte med nästa uppgift i menyn när man lämnade ett spel direkt efter rätt svar
- Typsnitten ligger i appen (`fonts/`) i stället för att hämtas från Google
- Bokstäver: ny knapp "Göm" döljer bokstaven så att barnet får lyssna. I ljudläget låter två alternativ aldrig likadant (C, S, Z)
- Fel svar låter mjukare, och efter två fel gungar rätt knapp
- Liten (4 år): ordet syns svagt i rutorna tills tre ord i rad blivit rätt, fem bokstäver att välja på i stället för sju, och matten har tre svar mellan 1 och 5
- Menyn: spelets namn läses upp av Karin när man trycker på det (fem nya inspelningar, nu 249 fraser)
- Räknare för förskoleläget: antal öppningar och startade spel per dag, nivå och spel. Inget om barn eller plattor sparas (koden i `worker/`)
- Nytt tema **Björnbäret** (`bjorn.html`), bara i förskoleläget och förvalt där: björnen flyttar ett bär från busken till korgen för varje löst uppgift, och tio bär ger björnkalas. Björnen, busken, korgen och solen går att trycka på
- Förskoleläget har egen ikon och ett eget sparat temaval
- Service worker v12

## 2026-12-17
- Nytt förskoleläge för Björnbäret på en egen adress (`/AliceLily/forskola/`): nivåknapparna Liten (4 år), Mellan (5 år) och Stor (6 år) i stället för Alice, Lily och Bo. Inga namn eller födelsedagar, hälsningen blir "Hej kompis!" och appen heter Björnbäret på hemskärmen
- Ny nivå 4 för 4-åringar (bara i förskoleläget): 20 ord med tre bokstäver utan svåra ljud eller dubbelbokstäver, tre bokstäver att välja mellan, plus upp till 5 och inget meningsspel
- Temabytet behåller förskoleläget, och service workern (v8) hittar appen offline även med `?forskola` i adressen
- Karin har spelat in de 8 nya orden (OST, RIS, ELD, ÖGA, ÖRA, BÄR, UFO, VAL) – nu har alla 244 fraser hennes röst
- P-ljudet (🗣️ Ljud) lät som "fff". Nu är det p-smällen utklippt ur Karins "stopp". `tools/voice.js` har fått listan `MANUAL` för handgjorda ljud som skriptet inte ska röra
- G-ljudet (🗣️ Ljud) är nu utklippt ur slutet av Karins "ägg"
- D-ljudet (🗣️ Ljud) är nu utklippt ur början av Karins "delfin"
- O (både namn och ljud) är ny: Karins "o" i stället för "ooo"
- T-ljudet (🗣️ Ljud) är nu utklippt ur slutet av Karins "katt"
- K-ljudet (🗣️ Ljud) är nu utklippt ur slutet av Karins "bok"
- B-ljudet (🗣️ Ljud) är nu utklippt ur Karins "bär", på samma sätt som P
- Signaturen heter nu "Skapad av: David Hefner" i stället för "Made by"
- Förskoleläget: knappen "← Byt person" heter "← Byt nivå"
- Squishy: mer luft mellan "Hej …!" och "Vad vill du göra idag?" i menyn
- Turbo: startsidan är kompaktare och ligger högre upp, så att polisstationen och vulkanen syns under korten (gäller även hemma)

## 2026-12-12
- tools/voice.js hittar nu ffmpeg även på Raspberry Pi:n (/usr/bin/ffmpeg), så tystnaden klipps bort när skriptet körs där också

## 2026-10-23
- Borttaget: webbläsarrösten sa ett extra "hej" (det gamla tricket för att väcka talmotorn på Android) precis före Karins hälsning
- Matte: bilderna (🍎🍎🍎…) håller sig nu i sina rutor – varje emoji är en egen bit så att raden alltid kan brytas (vissa emojis, t.ex. ⭐, gick inte att bryta mellan)
- Längst ner står nu bara ett litet "?". Trycker man på det glider en ruta upp med "Made by: David Hefner" och "Röst: Karin från ElevenLabs". Rutan stängs genom att svepa ner eller trycka utanför
- Mobil: appen får plats på telefoner i liggande läge. iPhones automatiska textförstoring är avstängd och en gemensam funktion i `content.js` krymper skärmen när något annars skulle hamna utanför kanten (gör inget på surfplattor)
- Service worker v7

## 2026-10-21
- Karins röst är klar: alla 236 fraser är inspelade – ord, meningar och mattetal pratar nu också med Karin i alla teman
- Mattetal spelas med större bitar ("sju plus" → "fem" → "är lika med tolv") så att tonfallet blir naturligt, och nästa bit laddas i förväg så att det inte blir pauser emellan
- Ljuden har fått tystnaden i början och slutet bortklippt och sparas i 64 kbit/s mono (mindre filer, snabbare uppspelning)
- `tools/voice.js` kan klippa isär en generering med många fraser (åtskilda med `[lång paus]`) och klippa ut ett ord ur ett annat ljud (KO tas ur "Se en ko.")
- Service worker v6 så att plattorna hämtar de nya ljuden

## 2026-10-09
- Ny röst: inspelade ljud med Karin (ElevenLabs) i alla fyra teman. Klart än så länge: hälsningar, alla bokstavsnamn och bokstavsljud samt matteorden. Det som inte är inspelat (tal, ord, meningar) pratar webbläsarens röst som förut. Robbo i Turbo behåller robotrösten
- Gemensam talfunktion `speakText` i `content.js` i stället för en kopia per tema. Mattetal spelas upp som byggbitar
- Ny knapp **🔤 Namn / 🗣️ Ljud** i bokstavsspelet: välj om bokstäver läses som namn eller ljud. Sparas per barn
- Service worker v5 sparar alla röstljud för offline-användning
- Nytt verktyg `tools/voice.js` som hämtar ljuden från ElevenLabs-historiken och gör checklistan `tools/fraser.html`
- "Röst: ElevenLabs" längst ner bredvid signaturen (krävs på ElevenLabs gratisnivå)

## 2026-10-08
- Ny `.gitignore` som hindrar hemliga nyckelfiler (`.env`, `*.env`) från att laddas upp till GitHub

## 2026-09-24
- Nivå 6 (Alice): bytt ut orden med sje-/tje-ljud (STJÄRNA, CHOKLAD, SKÖLDPADDA) mot KROKODIL, HELIKOPTER och PAPEGOJA. Meningarna hade inga sådana ljud och är oförändrade
- Alltid liggande läge: på surfplattor går appen till helskärm och låser skärmen i liggande läge vid första trycket. Hålls plattan ändå stående visas en "Vänd plattan!"-skylt. Gäller alla teman (koden ligger i `content.js`). Service worker cache v4
- Turbo: tryck på ett moln så blir det grått och ledset och det regnar ner på gatan med plask och regnljud (ibland blixt och åska). Molnen har fått ansikten
- Turbo: tryck på solen så blir den en sovande måne och det blir natt – mörk himmel med blinkande stjärnor, mörkare hus och tända fönster. Tryck på månen för att få dag igen
- Papper: på smala skärmar lyfts temaväljaren upp så att Natt-knappen inte hamnar över Turbo-knappen
- Ny profil **Bo** (5 år, blå med 🦖) i alla fyra teman. Bo får samma nivå som Lily. Födelsedagen i `content.js` är ungefärlig tills rätt datum läggs in
- Profilkorten har gjorts lite smalare så att tre kort får plats bredvid varandra
- Nytt tema **Turbo** (`turbo.html`) – en tecknad leksaksstad med bilar, polis, robotar och dinosaurier: roboten Robbo som vinkar och pratar med robotröst, fordon som kör förbi på gatan (polisbil med blåljus, racerbil, brandbil, dumper, monstertruck), polishelikopter, T-rex som promenerar förbi, brontosaurus bakom husen och en vulkan som får utbrott. Poängen är ett batteri som laddas, vid rätt svar susar ett fordon förbi och vid 10 poäng springer T-rexen över skärmen. Alla ljud skapas med Web Audio
- Temaväljaren har fått knappen 🚓 Turbo i alla teman, och service workern cachar turbo.html (cache v3)
- Bytt namn på temat Lera till **Squishy** (filen heter fortfarande `clay.html`, så sparade temaval fungerar som vanligt)
- Ny funktion "Dölj texten" i meningsspelet (nivå 6): meningen byts mot streck och man skriver efter det rösten läser upp (diktamen). Valet sparas per barn och meningen visas när den är rätt skriven
- Nytt tema **Papper** (`paper.html`) – papperscollage-diorama med regnbåge, slott, kanin och ballonger, djupeffekt när man lutar plattan, dag/natt-läge och saker att trycka på
- Nytt tema **Lera** (`clay.html`) – mjuka "lekdegs"-knappar som trycks ihop, lerfigurer med ansikten och tuggummikulor som poäng
- Temaväljare (Klassisk / Papper / Lera) på förstasidan – valet sparas och appen öppnar samma tema nästa gång
- Fräschat upp det klassiska temat: natthimmel med norrsken och stjärnfall, glaskort, 2×2-meny och liggande spellayout
- Åldern räknas nu ut automatiskt från barnens födelsedagar, med ett firande på födelsedagen
- Anpassat uppgifterna efter åldern: hela alfabetet och fler korta ord/meningar för Lily, fler långa ord/meningar för Alice, plus upp till 10 respektive 20, gånger och "hur många fattas?"-tal
- Svårighetsnivån följer åldern automatiskt (Lily får nivå 6 när hon fyller 6)
- Nytt: `content.js` med allt innehåll (ord, meningar, mattetal, födelsedagar) som delas av alla teman
- Bytt ut BANAN mot PÄRON eftersom talrösten uttalade ordet fel
- Service worker cachar de nya filerna för offline-användning (cache v2)

## 2026-04-26
- Ändrade orientering i manifest.json från portrait till landscape — appen körs nu i landscape-läge på tablets


- Lade till app-ikon (icon-192.png och icon-512.png) i icons/-mappen
- Fixade bugg: appen väntade inte tills rösten läst klart ord/mening/tal innan nästa uppgift startade — löst med onend-event istället för fast timeout

## 2026-04-13
- Bytt namn på appen från "Läs & Skriv" till "ABC & 123"
- Gjort appen till en PWA (Progressive Web App)
- Lagt till manifest.json med appinfo och ikonstöd
- Lagt till Service Worker (sw.js) för offline-användning
- Lagt till Apple-specifika meta-taggar för hemskärmsinstallation
- Förberett icons/-mapp för ikoner (192x192 och 512x512)



## Initial release
- Profilval för Alice och Lily
- Bokstavsövningar, ordspel och meningsbygge
- Poängsystem och framstegsvisning
- Text-to-speech via Web Speech API
- Barnvänlig design med animationer
