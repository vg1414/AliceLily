// =====================================================================
// content.js – gemensamt innehåll för alla teman (Klassisk, Papper, Squishy, Turbo)
// Ändra ord, meningar och svårighet HÄR så gäller det överallt.
// =====================================================================

// ---------- Temaväljare ----------
// Sparar valt tema i webbläsaren så appen öppnar samma tema nästa gång.
var THEMES={classic:'index.html',paper:'paper.html',clay:'clay.html',turbo:'turbo.html',bjorn:'bjorn.html'}; // bjorn finns bara i förskoleläget
function setTheme(t){
  try{localStorage.setItem(PRESCHOOL?'abcTheme_bb':'abcTheme',t)}catch(e){}
  // location.search (t.ex. "?forskola") följer med, så att förskoleläget finns kvar efter temabytet
  if(THEMES[t]&&location.pathname.indexOf(THEMES[t])<0)location.href=THEMES[t]+location.search;
}

// ---------- Förskoleläge (Björnbäret) ----------
// Öppnas appen via /AliceLily/forskola/ hamnar man på index.html?forskola. Då:
// - byts Alice, Lily och Bo mot tre nivåknappar: Liten (4 år), Mellan (5 år) och Stor (6 år).
//   Internt används samma tre profiler (bo/lily/alice) så att temanas färger och figurer finns kvar,
//   men de har inga namn och inga födelsedagar.
// - hälsar appen "Hej kompis!" och firar inga födelsedagar.
// - heter appen Björnbäret när den läggs till på hemskärmen (egen manifest-fil i forskola/).
// Inga barns namn sparas någonstans.
var PRESCHOOL=typeof location!=='undefined'&&/[?&]forskola\b/.test(location.search);
var PRESCHOOL_LEVELS={bo:{level:4,label:'Liten',age:'4 år',emoji:'🐣'},lily:{level:5,label:'Mellan',age:'5 år',emoji:'🐰'},alice:{level:6,label:'Stor',age:'6 år',emoji:'🐻'}};
if(PRESCHOOL&&typeof document!=='undefined')(function(){
  document.title='Björnbäret';
  var m=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(m)m.setAttribute('content','Björnbäret');
  var l=document.querySelector('link[rel="manifest"]');if(l)l.setAttribute('href','forskola/manifest.json');
  var ti=document.querySelector('link[rel="apple-touch-icon"]');if(ti)ti.setAttribute('href','icons/bjornbaret-192.png');
  function setup(){
    if(typeof PROFILES==='undefined')return;
    ['bo','lily','alice'].forEach(function(k){
      var info=PRESCHOOL_LEVELS[k],p=PROFILES[k];
      if(p){p.name='kompis';p.emoji=info.emoji}
      var btn=document.querySelector('[onclick="selectProfile(\''+k+'\')"]');if(!btn)return;
      var n=btn.querySelector('.name'),a=document.getElementById('age-'+k),ic=btn.querySelector('.orb,.badge span,.acc');
      if(n)n.textContent=info.label;
      if(a)a.textContent=info.age;
      if(ic)ic.textContent=info.emoji;
      btn.parentNode.appendChild(btn); // ordningen blir Liten, Mellan, Stor
    });
    document.querySelectorAll('.back-chip').forEach(function(b){b.textContent='← Byt nivå'});
    // Björnbäret-temat ligger först i temaväljaren (bara här, inte hemma)
    var tp=document.querySelector('.theme-picker .tp');
    if(tp){
      var bt=tp.cloneNode(true),here=location.pathname.indexOf('bjorn.html')>=0;
      bt.textContent='🐻 Björnbäret';bt.setAttribute('onclick',"setTheme('bjorn')");bt.classList.toggle('on',here);
      tp.parentNode.insertBefore(bt,tp);
    }
    // Menyn för Liten: temana skriver texterna för nivå 5, så de byts mot det som gäller på nivå 4
    var orig=window.setupMenu;
    if(orig)window.setupMenu=function(){
      orig.apply(this,arguments);
      if(level()!==4)return;
      var txt={words:'Korta ord med tre bokstäver',math:'Räkna upp till 5'};
      document.querySelectorAll('#menu-items > *').forEach(function(b){
        var d=b.querySelector('.desc'),t=b.textContent;if(!d)return;
        if(t.indexOf('Matte')>=0)d.textContent=txt.math;else if(t.indexOf('ord')>=0)d.textContent=txt.words;
      });
    };
  }
  // Temanas egna skript (där PROFILES finns) körs före DOMContentLoaded
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setTimeout(setup,0);
})();

// ---------- Alltid liggande läge ----------
// 1) manifest.json säger "orientation: landscape" – det gäller när appen öppnas via ikonen.
// 2) Vid första trycket försöker vi dessutom låsa skärmen i liggande läge. Android tillåter bara
//    låsning i helskärm, så misslyckas det går vi över till helskärm och låser sedan.
// 3) Hålls plattan ändå stående visas en "Vänd plattan!"-skylt över hela appen.
// (körs bara i webbläsaren – inte när tools/voice.js läser filen)
if(typeof document!=='undefined')(function(){
  function lockLandscape(){
    var so=screen.orientation;
    if(!so||!so.lock)return;
    so.lock('landscape').catch(function(){
      var el=document.documentElement,fs=el.requestFullscreen||el.webkitRequestFullscreen;
      if(fs&&!document.fullscreenElement){
        try{Promise.resolve(fs.call(el,{navigationUI:'hide'})).then(function(){return so.lock('landscape')}).catch(function(){})}catch(e){}
      }
    });
  }
  // försök vid varje tryck tills skärmen är liggande (t.ex. efter temabyte, då helskärmen släpps)
  document.addEventListener('pointerdown',function(){
    if(!matchMedia('(hover:none)').matches)return; // bara surfplattor/mobiler, aldrig datorer
    if(!screen.orientation||screen.orientation.type.indexOf('landscape')<0||!document.fullscreenElement)lockLandscape();
  },true);

  // "Vänd plattan!"-skylten. Visas bara på pekskärmar (hover:none) som hålls stående,
  // så att en vanlig datorskärm aldrig får den.
  var css='#rotate-overlay{display:none;position:fixed;inset:0;z-index:99999;background:linear-gradient(160deg,#2d1b69,#1a1035);color:#fff;'+
    'flex-direction:column;align-items:center;justify-content:center;gap:28px;text-align:center;font-family:Fredoka,"Lilita One",Nunito,sans-serif}'+
    '@media (orientation:portrait) and (hover:none){#rotate-overlay{display:flex}}'+
    '#rotate-overlay svg{width:42vw;max-width:260px;height:auto;animation:rotTablet 2.4s ease-in-out infinite}'+
    '#rotate-overlay b{font-size:clamp(2rem,8vw,3.4rem);font-weight:700}'+
    '#rotate-overlay span{font-size:clamp(1rem,4vw,1.5rem);opacity:.75;font-weight:600}'+
    '@keyframes rotTablet{0%,20%{transform:rotate(0)}55%,85%{transform:rotate(-90deg)}100%{transform:rotate(0)}}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  function addOverlay(){
    if(document.getElementById('rotate-overlay'))return;
    var d=document.createElement('div');d.id='rotate-overlay';
    d.innerHTML='<svg viewBox="0 0 120 170"><rect x="10" y="6" width="100" height="158" rx="16" fill="#ffd23f" stroke="#fff" stroke-width="6"/>'+
      '<rect x="22" y="20" width="76" height="118" rx="6" fill="#3b82ff"/><circle cx="60" cy="151" r="6" fill="#fff"/>'+
      '<circle cx="46" cy="70" r="6" fill="#fff"/><circle cx="74" cy="70" r="6" fill="#fff"/><path d="M44,94 q16,14 32,0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></svg>'+
      '<b>Vänd plattan! 🔄</b><span>Håll den liggande så funkar appen</span>';
    document.body.appendChild(d);
  }
  if(document.body)addOverlay();else document.addEventListener('DOMContentLoaded',addOverlay);
})();

// ---------- Födelsedagar & ålder ----------
// Datumen står INTE i koden (den är öppen för alla på nätet). De fylls i en gång per enhet under
// "?" längst ner och sparas bara i den enhetens webbläsare. Saknas ett datum används START_LEVEL
// och åldern visas inte.
var BIRTHDAY_NAMES={alice:'Alice',lily:'Lily',bo:'Bo'};
var START_LEVEL={alice:6,lily:5,bo:5};
var BIRTHDAYS=(function(){
  try{var b=JSON.parse(localStorage.getItem('abcBirthdays')||'{}');return b&&typeof b==='object'?b:{}}catch(e){return {}}
})();
function saveBirthday(key,date){
  if(/^\d{4}-\d{2}-\d{2}$/.test(date))BIRTHDAYS[key]=date;else delete BIRTHDAYS[key];
  try{localStorage.setItem('abcBirthdays',JSON.stringify(BIRTHDAYS))}catch(e){}
}
function ageOf(key){
  if(PRESCHOOL&&PRESCHOOL_LEVELS[key])return PRESCHOOL_LEVELS[key].level;
  if(!BIRTHDAYS[key])return START_LEVEL[key];
  var b=new Date(BIRTHDAYS[key]+'T00:00:00'),n=new Date(),a=n.getFullYear()-b.getFullYear();
  if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))a--;
  return a;
}
function isBirthday(key){
  if(PRESCHOOL||!BIRTHDAYS[key])return false;
  var b=new Date(BIRTHDAYS[key]+'T00:00:00'),n=new Date();
  return b.getMonth()===n.getMonth()&&b.getDate()===n.getDate();
}
function ageLabel(key){if(!PRESCHOOL&&!BIRTHDAYS[key])return '\u00a0';return isBirthday(key)?'🎂 '+ageOf(key)+' år idag!':ageOf(key)+' år'}
// Svårighetsnivå väljs från åldern: 5 år (och yngre) = nivå 5, 6 år och äldre = nivå 6.
// När Lily fyller 6 får hon alltså automatiskt de svårare uppgifterna.
// Nivå 4 (de minsta) finns bara i förskoleläget, där nivån väljs med knapparna Liten/Mellan/Stor.
function levelFor(key){
  if(PRESCHOOL&&PRESCHOOL_LEVELS[key])return PRESCHOOL_LEVELS[key].level;
  return ageOf(key)>=6?6:5;
}

// ---------- Uppgifter ----------
var CONTENT={
  // Nivå 4 – de minsta (bara i förskoleläget): korta ljudenliga ord med tre bokstäver,
  // utan sje-/tje-ljud och utan dubbelbokstäver. Bara de vanligaste bokstäverna, tre att välja
  // mellan i bokstavsspelet, räkna upp till 5 och inget meningsspel.
  4:{
    letters:"ABDEFGHIKLMNOPRSTUVÅÄÖ".split(""),
    choices:3,extraKeys:2,ghost:true,
    words:[
      {word:"SOL",hint:"☀️"},{word:"BIL",hint:"🚗"},{word:"HUS",hint:"🏠"},{word:"MUS",hint:"🐭"},
      {word:"BÅT",hint:"⛵"},{word:"FÅR",hint:"🐑"},{word:"ORM",hint:"🐍"},{word:"APA",hint:"🐒"},
      {word:"TÅG",hint:"🚂"},{word:"BOK",hint:"📖"},{word:"SKO",hint:"👟"},{word:"ROS",hint:"🌹"},
      {word:"OST",hint:"🧀"},{word:"RIS",hint:"🍚"},{word:"ELD",hint:"🔥"},{word:"ÖGA",hint:"👁️"},
      {word:"ÖRA",hint:"👂"},{word:"BÄR",hint:"🫐"},{word:"UFO",hint:"🛸"},{word:"VAL",hint:"🐋"}
    ],
    sentences:[]
  },
  // Nivå 5 – förskola: hela alfabetet, korta ljudenliga ord, plus upp till 10 och lite minus
  5:{
    letters:"ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ".split(""),
    words:[
      {word:"SOL",hint:"☀️"},{word:"KO",hint:"🐄"},{word:"BIL",hint:"🚗"},{word:"HUS",hint:"🏠"},
      {word:"IS",hint:"🧊"},{word:"MUS",hint:"🐭"},{word:"ÄGG",hint:"🥚"},{word:"BÅT",hint:"⛵"},
      {word:"FÅR",hint:"🐑"},{word:"GRIS",hint:"🐷"},{word:"ORM",hint:"🐍"},{word:"APA",hint:"🐒"},
      {word:"KAKA",hint:"🍪"},{word:"TÅG",hint:"🚂"},{word:"BOK",hint:"📖"},{word:"SKO",hint:"👟"},
      {word:"ROS",hint:"🌹"},{word:"ANKA",hint:"🦆"},{word:"FISK",hint:"🐟"},{word:"KATT",hint:"🐱"},
      {word:"HUND",hint:"🐶"},{word:"BOLL",hint:"⚽"},{word:"BUSS",hint:"🚌"},{word:"MÅNE",hint:"🌙"},
      {word:"NALLE",hint:"🧸"},{word:"GLASS",hint:"🍦"},{word:"LEJON",hint:"🦁"},{word:"HATT",hint:"🎩"}
    ],
    sentences:[
      {text:"JAG ÄR GLAD",emoji:"😊"},{text:"EN RÖD BIL",emoji:"🚗"},{text:"SE EN KO",emoji:"🐄"},
      {text:"EN FIN SOL",emoji:"☀️"},{text:"MIN KATT",emoji:"🐱"},{text:"EN STOR HUND",emoji:"🐶"},
      {text:"FISKEN SIMMAR",emoji:"🐟"},{text:"JAG GILLAR GLASS",emoji:"🍦"},{text:"EN LITEN MUS",emoji:"🐭"},
      {text:"BOLLEN ÄR RUND",emoji:"⚽"},{text:"VI LEKER UTE",emoji:"🌳"},{text:"APAN ÄR GLAD",emoji:"🐒"}
    ]
  },
  // Nivå 6 – förskoleklass: längre ord, längre meningar, tal upp till 20.
  // Inga sje- eller tje-ljud (SJ, STJ, CH, TJ, KJ, SK/K före E I Y Ä Ö …) – de är för svåra att stava än.
  6:{
    letters:"ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ".split(""),
    words:[
      {word:"BJÖRN",hint:"🐻"},{word:"HÄST",hint:"🐴"},{word:"FÅGEL",hint:"🐦"},{word:"ÄPPLE",hint:"🍎"},
      {word:"PÄRON",hint:"🍐"},{word:"TÅRTA",hint:"🎂"},{word:"BLOMMA",hint:"🌺"},{word:"KROKODIL",hint:"🐊"},
      {word:"HJÄRTA",hint:"❤️"},{word:"GRODA",hint:"🐸"},{word:"KANIN",hint:"🐰"},{word:"SKOLA",hint:"🏫"},
      {word:"DELFIN",hint:"🐬"},{word:"PRINSESSA",hint:"👸"},{word:"HELIKOPTER",hint:"🚁"},{word:"FLYGPLAN",hint:"✈️"},
      {word:"FJÄRIL",hint:"🦋"},{word:"ENHÖRNING",hint:"🦄"},{word:"REGNBÅGE",hint:"🌈"},{word:"SNÖGUBBE",hint:"⛄"},
      {word:"JORDGUBBE",hint:"🍓"},{word:"GIRAFF",hint:"🦒"},{word:"ELEFANT",hint:"🐘"},{word:"PINGVIN",hint:"🐧"},
      {word:"RAKET",hint:"🚀"},{word:"CYKEL",hint:"🚲"},{word:"PANNKAKA",hint:"🥞"},{word:"SPINDEL",hint:"🕷️"},
      {word:"PAPEGOJA",hint:"🦜"},{word:"BLÄCKFISK",hint:"🐙"},{word:"VULKAN",hint:"🌋"},{word:"KRONA",hint:"👑"}
    ],
    sentences:[
      {text:"KATTEN SOVER PÅ SOFFAN",emoji:"🐱"},
      {text:"FJÄRILEN FLYGER ÖVER ÄNGEN",emoji:"🦋"},
      {text:"VI ÅKTE TILL STRANDEN IGÅR",emoji:"🏖️"},
      {text:"MIN KOMPIS HAR EN HAMSTER",emoji:"🐹"},
      {text:"REGNBÅGEN LYSER PÅ HIMLEN",emoji:"🌈"},
      {text:"JAG VILL LÄSA EN BOK OM DRAKAR",emoji:"🐉"},
      {text:"PRINSESSAN BOR I ETT SLOTT",emoji:"🏰"},
      {text:"SNÖFLINGORNA FALLER SAKTA NER",emoji:"❄️"},
      {text:"VI BAKADE KANELBULLAR TILLSAMMANS",emoji:"🍩"},
      {text:"ENHÖRNINGEN SPRINGER GENOM SKOGEN",emoji:"🦄"},
      {text:"PINGVINEN GLIDER PÅ ISEN",emoji:"🐧"},
      {text:"VI BYGGER EN STOR SNÖGUBBE",emoji:"⛄"},
      {text:"RAKETEN FLYGER TILL MÅNEN",emoji:"🚀"},
      {text:"DELFINEN HOPPAR I HAVET",emoji:"🐬"},
      {text:"MORMOR BAKAR PANNKAKOR",emoji:"🥞"}
    ]
  }
};

var MATH_EMOJIS=["🍎","🌟","🍪","🐱","🌸","💎","🍓","🐶","🦋","🎈","🍭","⭐","🐸","🌈","🎀"];

// ---------- Mattetal ----------
// Returnerar ett färdigt tal: {a, b, op, answer, missing, total, options, hint, say, sayAnswer}
// missing=true betyder "a + ? = total" – då är svaret b.
function makeMathTask(level,emoji){
  function r(lo,hi){return lo+Math.floor(Math.random()*(hi-lo+1))}
  function pk(arr){return arr[Math.floor(Math.random()*arr.length)]}
  var t={missing:false},kind;
  if(level<=4){
    // de minsta: bara plus, och svaret är högst 5 – barnen räknar bilderna
    t.a=r(1,4);t.b=r(1,5-t.a);t.op='+';t.answer=t.a+t.b;
  }else if(level<=5){
    kind=pk(['+','+','+','-']);
    if(kind==='+'){t.a=r(1,6);t.b=r(1,10-t.a);t.op='+';t.answer=t.a+t.b}
    else{t.a=r(3,7);t.b=r(1,t.a-1);t.op='-';t.answer=t.a-t.b}
  }else{
    kind=pk(['+','+','-','-','×','?']);
    if(kind==='+'){t.a=r(3,12);t.b=r(2,20-t.a);t.op='+';t.answer=t.a+t.b}
    else if(kind==='-'){t.a=r(6,20);t.b=r(1,t.a-1);t.op='-';t.answer=t.a-t.b}
    else if(kind==='×'){t.a=r(2,4);t.b=pk([2,3,5]);t.op='×';t.answer=t.a*t.b}
    else{t.a=r(2,9);t.b=r(1,15-t.a);t.op='+';t.missing=true;t.answer=t.b}
  }
  t.total=t.op==='+'?t.a+t.b:(t.op==='-'?t.a-t.b:t.a*t.b);
  var word={'+':'plus','-':'minus','×':'gånger'}[t.op];
  if(t.missing){
    t.hint='Hur många fattas?';
    t.say=t.a+' plus hur många blir '+t.total;
    t.sayAnswer=t.a+' plus '+t.b+' är lika med '+t.total;
  }else{
    t.hint=t.op==='×'?(t.a+' grupper med '+t.b+' '+emoji+' – hur många?'):(level<=5?(t.op==='+'?'Räkna ihop!':'Hur många blir kvar?'):'Vad blir det?');
    t.say=t.a+' '+word+' '+t.b;
    t.sayAnswer=t.a+' '+word+' '+t.b+' är lika med '+t.answer;
  }
  // fyra svarsalternativ nära det rätta svaret (nivå 4: tre stycken, alla mellan 1 och 5)
  var many=level<=4?3:4,high=level<=4?5:99,opts=[t.answer],spread=level<=5?2:4,low=level<=4?1:0;
  while(opts.length<many){var w=Math.min(high,Math.max(low,t.answer+r(-spread,spread)));if(opts.indexOf(w)<0)opts.push(w)}
  t.options=opts;
  return t;
}

// ---------- Rösten (inspelade ljud med Karin från ElevenLabs) ----------
// Allt appen säger finns som små mp3-filer i mappen audio/. Listan över vilka filer som finns
// ligger i audio/voices.js (skapas av tools/voice.js). Saknas ett ljud används webbläsarens röst.
// Mattetal spelas som byggbitar: "7" → "plus" → "5" → "är lika med" → "12".
var VOICE_LETTERS={A:'a',B:'be',C:'se',D:'D',E:'e',F:'eff',G:'Gheeh',H:'hå',I:'i',J:'Jii',K:'kå',L:'ell',M:'emm',N:'enn',
  O:'ooo',P:'pee.',Q:'ku',R:'ärr',S:'ess',T:'te',U:'u',V:'vee',W:'dubbel-vee',X:'ekss',Y:'y',Z:'säta','Å':'å [förvånad]','Ä':'ä','Ö':'ö'};
var VOICE_NUMBERS=['noll','ett','två','tre','fyra','fem','sex','sju','åtta','nio','tio','elva','tolv','tretton','fjorton',
  'femton','sexton','sjutton','arton','nitton','tjugo'];
// Sägs när man trycker på ett spel i menyn
var VOICE_MENU={letters:'Bokstäver',words:'Skriv ord',read:'Läs meningar',read6:'Skriv meningar',math:'Matte'};
var VOICE_NAMES=['Alice','Lily','Bo'];
// Specialstavningar: ord som ElevenLabs uttalar fel (t.ex. på engelska) får en annan stavning
// i checklistan. Barnen ser fortfarande det vanliga ordet – det här gäller bara inspelningen.
var VOICE_SPELL={KO:'Kuu'};
// Bokstavsljud (i stället för bokstavsnamn) – dubbelljuden får samma ljud som sin "tvilling"
var VOICE_SOUNDS={A:'a',B:'b',C:'sss',D:'d',E:'eee',F:'fff',G:'g',H:'hhh',I:'iiii',J:'jjj',K:'k',L:'llllllll',M:'mmm',N:'nnn',
  O:'ooo',P:'pppp',Q:'k',R:'rrr',S:'sss',T:'tttt',U:'u',V:'vvvv',W:'vvvv',X:'kss',Y:'yyyy',Z:'sss','Å':'å','Ä':'äää','Ö':'ö'};

// Gör om en text till ett filnamn: "Hej Alice" → "hej-alice", "Ö" → "oe"
function voiceKey(text){
  return String(text).toLowerCase().trim().replace(/[!?.,]/g,'').replace(/å/g,'aa').replace(/ä/g,'ae').replace(/ö/g,'oe')
    .replace(/\s+/g,'-').replace(/[^a-z0-9-]/g,'');
}
// Alla fraser som ska spelas in. key = filnamnet, say = texten att klistra in hos ElevenLabs.
function voicePhrases(){
  var list=[],seen={};
  function cap(s){s=s.toLowerCase();return s.charAt(0).toUpperCase()+s.slice(1)}
  function add(group,appText,say){var k=voiceKey(appText);if(seen[k])return;seen[k]=1;list.push({group:group,key:k,say:say})}
  VOICE_NAMES.forEach(function(n){add('Hälsningar','hej '+n,'Hej '+n+'!')});
  VOICE_NAMES.forEach(function(n){add('Hälsningar','grattis på födelsedagen '+n,'Grattis på födelsedagen '+n+'!')});
  Object.keys(VOICE_MENU).forEach(function(k){add('Menyn',VOICE_MENU[k],VOICE_MENU[k]+'.')});
  add('Hälsningar','hej hej','Hej hej!');add('Hälsningar','god natt','God natt!');
  CONTENT[5].letters.forEach(function(l){add('Bokstäver',l,VOICE_LETTERS[l])});
  CONTENT[5].letters.forEach(function(l){add('Bokstavsljud','ljud '+VOICE_SOUNDS[l],VOICE_SOUNDS[l])});
  [4,5,6].forEach(function(lv){CONTENT[lv].words.forEach(function(w){add('Ord nivå '+lv,w.word,VOICE_SPELL[w.word]||cap(w.word))})});
  [5,6].forEach(function(lv){CONTENT[lv].sentences.forEach(function(s){add('Meningar nivå '+lv,s.text,cap(s.text)+'.')})});
  VOICE_NUMBERS.forEach(function(w,i){add('Tal',String(i),w)});
  ['plus','minus','gånger','är lika med','plus hur många blir'].forEach(function(w){add('Matteord',w,w)});
  // Större mattebitar så att tonfallet blir naturligt: "sju plus" → "fem" → "är lika med tolv".
  // Intervallen följer makeMathTask (nivå 5 och 6) nedan.
  function range(a,b,fn){for(var i=a;i<=b;i++)fn(i)}
  range(1,12,function(i){add('Mattebitar',i+' plus',VOICE_NUMBERS[i]+' plus')});
  range(3,20,function(i){add('Mattebitar',i+' minus',VOICE_NUMBERS[i]+' minus')});
  range(2,4,function(i){add('Mattebitar',i+' gånger',VOICE_NUMBERS[i]+' gånger')});
  range(2,9,function(i){add('Mattebitar',i+' plus hur många blir',VOICE_NUMBERS[i]+' plus hur många blir')});
  range(1,20,function(i){add('Mattebitar','är lika med '+i,'är lika med '+VOICE_NUMBERS[i])});
  return list;
}

// Vilka ljudbitar behövs för en text? Hela frasen om den finns, annars så långa bitar som möjligt
// från vänster: "7 plus 5 är lika med 12" → "7 plus", "5", "är lika med 12" (och saknas de större
// bitarna används de små: "7", "plus" …). Returnerar null om något saknas – då pratar webbläsaren.
function voiceClips(text){
  var have=typeof VOICE_FILES!=='undefined'?VOICE_FILES:{},w=String(text).trim().split(/\s+/),out=[],i=0;
  while(i<w.length){
    for(var j=w.length;j>i;j--){var k=voiceKey(w.slice(i,j).join(' '));if(have[k]){out.push(k);break}}
    if(j===i)return null;
    i=j;
  }
  return out.length?out:null;
}

// Uppspelningskö: varje anrop blir ett "jobb" med en eller flera ljudbitar som spelas i följd.
// Ljudspelarna sparas i voiceCache och laddas i förväg, så att nästa bit ligger redo direkt
// när den förra tar slut (annars blir det en laddningspaus mellan varje bit i ett mattetal).
var voiceQ=[],voiceEl=null,voiceBusy=false,voiceCache={};
function voiceAudio(k){
  var a=voiceCache[k];
  if(!a){a=new Audio('audio/'+k+'.mp3');a.preload='auto';try{a.load()}catch(e){}voiceCache[k]=a}
  return a;
}
function voiceNext(){
  var job=voiceQ[0];
  if(!job){voiceBusy=false;voiceEl=null;return}
  voiceBusy=true;
  if(!job.clips.length){voiceQ.shift();if(job.onDone)setTimeout(job.onDone,400);voiceNext();return}
  var a=voiceAudio(job.clips.shift());voiceEl=a;
  try{a.currentTime=0}catch(e){}
  a.onended=function(){a.onended=a.onerror=null;voiceNext()};
  a.onerror=function(){a.onended=a.onerror=null;job.clips=[];voiceNext()}; // trasig fil → hoppa över, men spelet fortsätter
  var p=a.play();if(p&&p.catch)p.catch(function(){if(voiceEl===a&&a.onerror)a.onerror()});
}
// Stoppa allt som låter. Avbrutna jobb får ändå sin onDone så att spelet inte fastnar.
function voiceStop(){
  var old=voiceQ;voiceQ=[];voiceBusy=false;
  if(voiceEl){voiceEl.onended=voiceEl.onerror=null;voiceEl.pause();voiceEl=null}
  old.forEach(function(j){if(j.onDone)setTimeout(j.onDone,0)});
  if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel();
}

// speakText används av alla teman. pitch skickas bara av Robbo i Turbo – han behåller robotrösten.
// Kommer två anrop inom en halv sekund läggs det andra i kö, annars avbryts det som låter.
var lastSpeakTime=0;
function speakText(text,rate,onDone,pitch){
  if(!text){if(onDone)onDone();return}
  var now=Date.now();if(now-lastSpeakTime>500&&!(voiceQ[0]&&voiceQ[0].intro))voiceStop(); // spelets namn får prata klartlastSpeakTime=now;
  if(PRESCHOOL&&/^hej kompis$/i.test(text))text='hej hej'; // förskoleläget: Karin har spelat in Hej hej
  var clips=pitch?null:voiceClips(text);
  if(clips){
    clips.forEach(voiceAudio); // börja ladda alla bitar direkt
    voiceQ.push({clips:clips,onDone:onDone});
    if(!voiceBusy)voiceNext();return;
  }
  if(!('speechSynthesis' in window)){if(onDone)onDone();return}
  try{
    var u=new SpeechSynthesisUtterance(String(text).replace(/^ljud /,'').toLowerCase());
    u.lang='sv-SE';u.rate=rate||0.7;u.pitch=pitch||1.1;u.volume=1;
    if(onDone)u.onend=function(){setTimeout(onDone,400)};
    speechSynthesis.speak(u);
  }catch(e){if(onDone)onDone()}
}

// ---------- Bokstavsnamn eller bokstavsljud ----------
// Valet görs med knappen under bokstaven i bokstavsspelet och sparas per barn i webbläsaren.
// Gäller både bokstavsspelet och när man trycker på bokstäver i ord- och meningsspelet (nivå 5).
function letterSoundKey(){return 'abcLetterSound_'+(PRESCHOOL?'bb_':'')+currentProfile}
function letterSoundsOn(){try{return localStorage.getItem(letterSoundKey())==='1'}catch(e){return false}}
// Det appen ska säga för en bokstav: "B" (namnet, Karin säger "be") eller "ljud b" (ljudet)
function letterSay(l){return letterSoundsOn()&&VOICE_SOUNDS[l]?'ljud '+VOICE_SOUNDS[l]:l}
function renderLetterToggle(){
  var b=document.getElementById('letter-toggle');
  if(b)b.textContent=letterSoundsOn()?'🗣️ Ljud':'🔤 Namn';
}
function toggleLetterSound(){
  try{localStorage.setItem(letterSoundKey(),letterSoundsOn()?'0':'1')}catch(e){}
  renderLetterToggle();
  // Finns nu två knappar som låter likadant (t.ex. C och S i ljudläget)? Ta en ny uppgift i stället.
  var snd=[].map.call(document.querySelectorAll('#letter-options button'),function(b){return letterSay(b.textContent.trim())});
  if(!letterLocked&&snd.some(function(x,i){return snd.indexOf(x)!==i})){letterLocked=true;initLetterRound();return}
  speakTargetLetter(); // lyssna direkt hur det låter nu
}

// ---------- "?" längst ner: vem som gjort appen och var rösten kommer ifrån ----------
// Varje tema har en .made-by-ruta i hörnet. Den byts mot ett litet "?" (färg och plats från temat).
// Trycker man på det glider en ruta upp nerifrån. Den stängs genom att man sveper ner den
// (rutan följer fingret, stängs vid långt eller snabbt drag, fjädrar tillbaka annars)
// eller trycker/sveper på den mörka ytan utanför.
if(typeof document!=='undefined')(function(){
  var css='.made-by.info{pointer-events:auto;cursor:pointer;width:1.9em;height:1.9em;border-radius:50%;border:1.5px solid currentColor;'+
    'display:flex;align-items:center;justify-content:center;font-size:.75rem;padding:0;background:none;font-family:inherit}'+
    '#info-bg{position:fixed;inset:0;z-index:99990;background:rgba(10,8,25,.45);opacity:0;transition:opacity .25s;touch-action:none}'+
    '#info-bg.open{opacity:1}'+
    '#info-sheet{position:fixed;left:50%;bottom:0;z-index:99991;width:min(420px,92vw);transform:translate(-50%,110%);'+
    'transition:transform .32s cubic-bezier(.2,.9,.3,1.1);background:#fff;color:#2a2340;border-radius:22px 22px 0 0;'+
    'padding:10px 24px max(22px,env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.25);text-align:center;'+
    'font-family:Nunito,Fredoka,sans-serif;touch-action:none}'+
    '#info-sheet.open{transform:translate(-50%,0)}#info-sheet.drag{transition:none}'+
    '#info-sheet .grip{width:44px;height:5px;border-radius:3px;background:#d6d0e6;margin:0 auto 14px}'+
    '#info-sheet label{display:flex;justify-content:space-between;align-items:center;margin:6px auto;max-width:300px;font-weight:700}'+
    '#info-sheet input{font:inherit;color:inherit;background:#f5f2ff;border:1px solid #d6d0e6;border-radius:10px;padding:6px 10px}'+
    '#info-sheet hr{border:0;border-top:1px solid #e6e0f2;margin:14px 0}'+
    '#info-sheet p{margin:6px 0;font-size:1rem;font-weight:700}#info-sheet small{color:#8a83a0;font-weight:600}';
  function setup(){
    var mb=document.querySelector('.made-by');if(!mb)return;
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    mb.textContent='?';mb.classList.add('info');mb.setAttribute('role','button');mb.setAttribute('aria-label','Om appen');
    var bg=document.createElement('div');bg.id='info-bg';
    var sh=document.createElement('div');sh.id='info-sheet';
    sh.innerHTML='<div class="grip"></div>'+(PRESCHOOL?'':'<p>Födelsedagar</p>'+Object.keys(BIRTHDAY_NAMES).map(function(k){
      return '<label>'+BIRTHDAY_NAMES[k]+'<input type="date" data-k="'+k+'" value="'+String(BIRTHDAYS[k]||'').replace(/[^0-9-]/g,'')+'"></label>'}).join('')+
      '<small>Sparas bara på den här enheten</small><hr>')+'<p>Skapad av: David Hefner</p><p>Röst: Karin från ElevenLabs</p><small>elevenlabs.io</small>';
    var changed=false;
    sh.addEventListener('change',function(e){var k=e.target.getAttribute('data-k');if(k){saveBirthday(k,e.target.value);changed=true}});
    function open(){document.body.appendChild(bg);document.body.appendChild(sh);void sh.offsetWidth;bg.classList.add('open');sh.classList.add('open')}
    function close(){bg.classList.remove('open');sh.classList.remove('open','drag');sh.style.transform='';
      setTimeout(function(){if(!sh.classList.contains('open')){bg.remove();sh.remove();if(changed)location.reload()}},320)}
    mb.addEventListener('click',open);
    bg.addEventListener('pointerdown',close); // tryck eller svep utanför stänger
    // svep ner för att stänga
    var y0=0,t0=0,dy=0,down=false;
    sh.addEventListener('pointerdown',function(e){if(e.target.closest('label'))return;down=true;y0=e.clientY;t0=Date.now();dy=0;sh.classList.add('drag');try{sh.setPointerCapture(e.pointerId)}catch(_){}});
    sh.addEventListener('pointermove',function(e){if(!down)return;dy=Math.max(0,e.clientY-y0);sh.style.transform='translate(-50%,'+dy+'px)';bg.style.opacity=String(Math.max(0,1-dy/300))});
    function up(){if(!down)return;down=false;sh.classList.remove('drag');bg.style.opacity='';
      var fast=dy/Math.max(1,Date.now()-t0)>0.5;
      if(dy>80||(fast&&dy>20))close();else sh.style.transform=''; // långt eller snabbt drag stänger, annars fjädrar den tillbaka
    }
    sh.addEventListener('pointerup',up);sh.addEventListener('pointercancel',up);
  }
  if(document.body)setup();else document.addEventListener('DOMContentLoaded',setup);
})();

// ---------- Få plats på mobilen ----------
// Temana är byggda för surfplattor (600–800 px höga). En mobil i liggande läge är bara 300–430 px,
// och då kan delar av en skärm hamna under kanten. Därför:
// 1) iPhone förstorar annars texten automatiskt i liggande läge – det stängs av.
// 2) Efter att en skärm ritats upp mäts om något sticker ut. Gör det det krymps hela skärmen
//    (CSS scale) lika mycket åt alla håll tills allt får plats. Skärmen får samtidigt en
//    större "låtsasyta" (bredd/höjd delat med skalan) så att den fortfarande fyller hela fönstret.
//    På surfplattor får allt plats och då händer ingenting.
if(typeof document!=='undefined')(function(){
  var st=document.createElement('style');
  st.textContent='html{-webkit-text-size-adjust:100%;text-size-adjust:100%}'+
    '#fit-probe{position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none}';
  document.head.appendChild(st);
  var probe,current=null,scale=1,pending=false,full=false;

  // Hur långt ner/åt höger går innehållet, utan att räkna med animationer (offsetTop i stället
  // för getBoundingClientRect – annars skulle inflygande animationer räknas som att något sticker ut)
  function extent(scr){
    var maxB=0,maxR=0,els=scr.getElementsByTagName('*');
    for(var i=0;i<els.length;i++){
      var e=els[i];if(!e.offsetParent||!e.offsetHeight)continue;
      var t=0,l=0,n=e;
      while(n&&n!==scr){t+=n.offsetTop;l+=n.offsetLeft;n=n.offsetParent}
      if(n!==scr)continue; // fast positionerade saker (t.ex. konfetti) räknas inte
      maxB=Math.max(maxB,t+e.offsetHeight);maxR=Math.max(maxR,l+e.offsetWidth);
    }
    return {b:maxB,r:maxR};
  }
  var natW=0,natH=0; // skärmens egen storlek innan krympning
  function apply(scr,s){
    scale=s;
    // CSS-egenskapen scale (inte transform) – så krockar den inte med temans egna animationer,
    // t.ex. Pappers inflygning som slutar med transform:none och ligger kvar
    if(s>=1){scr.style.scale=scr.style.transformOrigin=scr.style.width=scr.style.height=scr.style.right=scr.style.bottom='';return}
    scr.style.transformOrigin='0 0';scr.style.scale=String(s);
    scr.style.right=scr.style.bottom='auto';
    scr.style.width=(natW/s)+'px';scr.style.height=(natH/s)+'px';
  }
  function fit(){
    pending=false;
    var scr=document.querySelector('.screen.active');if(!scr)return;
    if(!probe){probe=document.createElement('div');probe.id='fit-probe';document.body.appendChild(probe)}
    if(scr!==current||full){if(current&&current!==scr)apply(current,1);current=scr;apply(scr,1);natW=scr.offsetWidth;natH=scr.offsetHeight}
    full=false;
    // Innehållet ska hålla sig innanför skärmens kant minus marginalen nertill/till höger (eller
    // iPhones hemstreck om temat inte redan har marginal för det). Allt räknas i skärmens egna,
    // okrympta mått: med skalan s är skärmen natH/s hög inuti, och marginalen krymper inte.
    var cs=getComputedStyle(scr),padB=parseFloat(cs.paddingBottom)||0,padR=parseFloat(cs.paddingRight)||0,home=probe.offsetHeight||0;
    for(var k=0;k<12;k++){
      var x=extent(scr),pb=Math.max(padB,home/scale);
      if(x.b<=natH/scale-pb+1&&x.r<=natW/scale-padR+1)break;
      var need=Math.min(natH/(x.b+pb),natW/(x.r+padR));
      apply(scr,Math.max(0.5,Math.min(scale*0.97,need)));
      if(scale<=0.5)break;
    }
  }
  function later(all){if(all)full=true;if(!pending){pending=true;requestAnimationFrame(fit)}}
  function setup(){
    var mo=new MutationObserver(function(list){
      for(var i=0;i<list.length;i++)if(list[i].attributeName==='class'&&list[i].target.classList&&list[i].target.classList.contains('screen')){later(true);return}
      later(false); // innehållet ändrades (ny uppgift, rätt svar …) – krymp mer om det behövs
    });
    document.querySelectorAll('.screen').forEach(function(s){mo.observe(s,{attributes:true,attributeFilter:['class'],childList:true,subtree:true,characterData:true})});
    addEventListener('resize',function(){later(true)});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){later(true)});
    later(true);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();

// ---------- Hjälp i spelen (gemensamt för alla teman) ----------
// Temana har samma namn på sina spelfunktioner. Här läggs hjälpen utanpå dem, så att den
// bara behöver finnas på ett ställe:
// - lämnar man ett spel tystnar det, och ingen ny uppgift startar i bakgrunden
// - "Göm bokstaven": barnet hör bokstaven men ser den inte
// - fel svar låter mjukt, och efter två fel gungar rätt knapp
// - nivå 4: ordet syns svagt i rutorna tills barnet klarat tre ord i rad utan fel
var activeGame=null,misses=0,ghostStreak=0;
var GAME_LOCK={letters:'letterLocked',words:'wordLocked',read:'readLocked',math:'mathLocked'};

function letterHideKey(){return 'abcHideLetter_'+(PRESCHOOL?'bb_':'')+currentProfile}
function letterHidden(){try{return localStorage.getItem(letterHideKey())==='1'}catch(e){return false}}
function toggleHideLetter(){
  try{localStorage.setItem(letterHideKey(),letterHidden()?'0':'1')}catch(e){}
  renderHiddenLetter();speakTargetLetter();
}
function renderHiddenLetter(){
  var el=document.getElementById('target-letter'),b=document.getElementById('hide-letter');
  if(el&&targetLetter)el.textContent=letterHidden()&&!letterLocked?'?':targetLetter;
  if(b)b.textContent=letterHidden()?'👁️ Visa':'🙈 Göm';
}
function speakTargetLetter(){if(activeGame==='letters'&&targetLetter)speakText(letterSay(targetLetter),0.6)}
// Rätt bokstav + några fel. I ljudläget får två alternativ aldrig låta likadant (C, S och Z är alla "sss").
function letterChoices(c){
  var arr=[targetLetter];
  function same(a,b){return a===b||(letterSoundsOn()&&VOICE_SOUNDS[a]===VOICE_SOUNDS[b])}
  while(arr.length<(c.choices||4)){
    var r=c.letters[Math.floor(Math.random()*c.letters.length)];
    if(!arr.some(function(a){return same(a,r)}))arr.push(r);
  }
  return arr;
}
// Gungar knappen med rätt svar
function nudge(boxId,answer){
  document.querySelectorAll('#'+boxId+' button').forEach(function(b){
    if(b.textContent.trim()!==String(answer)||!b.animate)return;
    b.animate([{transform:'none'},{transform:'rotate(-5deg) scale(1.08)'},{transform:'rotate(5deg) scale(1.08)'},{transform:'none'}],{duration:700,iterations:2,easing:'ease-in-out'});
  });
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',function(){
  if(typeof startGame==='undefined')return;
  var st=document.createElement('style');
  st.textContent='.letter-slot.ghost{color:rgba(60,45,100,.28)!important}'+
    '.answer-grid button:nth-child(3):last-child{grid-column:1/-1;justify-self:center;width:calc(50% - 10px)}';
  document.head.appendChild(st);
  function wrap(name,fn){var orig=window[name];window[name]=function(){return fn(orig,this,arguments)}}

  wrap('startGame',function(orig,t,a){
    activeGame=a[0];misses=0;window[GAME_LOCK[activeGame]]=true; // låst = redo för första uppgiften
    var k=voiceKey(VOICE_MENU[activeGame==='read'&&level()>=6?'read6':activeGame]);
    orig.apply(t,a);
    if(typeof VOICE_FILES!=='undefined'&&VOICE_FILES[k]){voiceQ.push({clips:[k],intro:true});if(!voiceBusy)voiceNext()}
  });
  wrap('showScreen',function(orig,t,a){
    if(!GAME_LOCK[a[0]]&&activeGame){activeGame=null;voiceStop()}
    return orig.apply(t,a);
  });
  // En ny uppgift får bara starta om spelet är öppet och förra uppgiften är klar (låst).
  // Annars är det en gammal timer från ett spel som barnet redan lämnat.
  [['initLetterRound','letters'],['initWordRound','words'],['initReadRound','read'],['initMathRound','math']].forEach(function(x){
    wrap(x[0],function(orig,t,a){
      if(activeGame!==x[1]||!window[GAME_LOCK[x[1]]])return;
      misses=0;orig.apply(t,a);
      if(x[1]==='letters')renderHiddenLetter();
    });
  });
  [['speakCurrentWord','words'],['speakCurrentSentence','read'],['speakCurrentMath','math']].forEach(function(x){
    wrap(x[0],function(orig,t,a){if(activeGame===x[1])orig.apply(t,a)});
  });

  // Mjukt "hm-hm" i stället för surr
  window.playWrong=function(){
    try{var c=getAudioCtx();
      [[330,0,.16],[277,.13,.24]].forEach(function(n){
        var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+n[1];
        o.type='sine';o.frequency.value=n[0];o.connect(g);g.connect(c.destination);
        g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+n[2]);o.start(t);o.stop(t+n[2]);
      });
    }catch(e){}
  };

  // Räkna fel. isRight körs före svaret, för svaret kan byta uppgift.
  function guard(name,lock,isRight,hint){
    wrap(name,function(orig,t,a){
      if(window[lock])return orig.apply(t,a);
      var ok=isRight(a[0]);orig.apply(t,a);
      if(ok){misses=0;return}
      if(++misses>=2)setTimeout(hint,550); // efter att fel knapp skakat klart
    });
  }
  guard('guessLetter','letterLocked',function(l){return l===targetLetter},function(){if(!letterLocked&&misses>=2)nudge('letter-options',targetLetter)});
  guard('guessMath','mathLocked',function(g){return g===mathTask.answer},function(){if(!mathLocked&&misses>=2)nudge('math-options',mathTask.answer)});
  guard('wordKeyPress','wordLocked',function(k){return shuffledWords[wordIdx].word[wordTyped.length]===k},
    function(){if(!wordLocked&&misses>=2)nudge('word-keyboard',shuffledWords[wordIdx].word[wordTyped.length])});
  guard('readKeyPress','readLocked',function(k){return shuffledSentences[readIdx].text[readTyped.length]===k},
    function(){if(readLocked||misses<2)return;var n=shuffledSentences[readIdx].text[readTyped.length];nudge('read-keyboard',n===' '?'mellanslag':n)});

  // Rätt svar visar den gömda bokstaven
  wrap('guessLetter',function(orig,t,a){orig.apply(t,a);if(letterLocked)renderHiddenLetter()});

  // Svaga bokstäver i rutorna (nivå 4)
  wrap('renderWordSlots',function(orig,t,a){
    orig.apply(t,a);
    if(!CONTENT[level()].ghost||ghostStreak>=3)return;
    document.querySelectorAll('#word-slots .letter-slot').forEach(function(d,i){
      if(i>=wordTyped.length){d.textContent=a[0][i];d.classList.add('ghost')}
    });
  });
  wrap('wordKeyPress',function(orig,t,a){
    var was=wordLocked;orig.apply(t,a);
    if(!was&&wordLocked)ghostStreak=wordFirstTry?ghostStreak+1:0; // ett ord med fel → stödet kommer tillbaka
  });
  wrap('selectProfile',function(orig,t,a){ghostStreak=0;return orig.apply(t,a)});

  // Knappen "Göm" bredvid Namn/Ljud
  var tog=document.getElementById('letter-toggle');
  if(tog){
    var b=document.createElement('button');b.id='hide-letter';b.className=tog.className;b.style.marginLeft='.5em';
    b.onclick=toggleHideLetter;tog.after(b);
  }
});

// ---------- Räknare (bara förskoleläget) ----------
// Skickar "nivå/spel" när ett spel startas, och "app/open" en gång när appen öppnas. Inget om barnet
// eller plattan. Koden som tar emot ligger i worker/. Öppna sidan med ?forskola&raknainte en gång
// för att en enhet (t.ex. Davids egen) aldrig ska räknas.
var COUNT_URL='https://bjornbaret-rakna.davhef.workers.dev';
function countUse(what){
  try{
    if(/[?&]raknainte\b/.test(location.search))localStorage.setItem('abcRaknaInte','1');
    if(!PRESCHOOL||location.hostname!=='vg1414.github.io'||localStorage.getItem('abcRaknaInte'))return;
    navigator.sendBeacon(COUNT_URL,what);
  }catch(e){}
}
if(PRESCHOOL&&typeof document!=='undefined')document.addEventListener('DOMContentLoaded',function(){
  if(typeof startGame==='undefined')return;
  try{if(!sessionStorage.getItem('abcOpen')){sessionStorage.setItem('abcOpen','1');countUse('app/open')}}catch(e){}
  var orig=window.startGame;
  window.startGame=function(mode){countUse(PRESCHOOL_LEVELS[currentProfile].label+'/'+mode);return orig.apply(this,arguments)};
});

// ---------- Bilden reagerar på rätt ord ----------
// Varje rörelse är en lista med lägen. Bilen kör ut till vänster (tonar bort) och kommer in från höger.
var MOVES={
  kor:['none','translateX(8%)','translateX(-175%)',['translateX(175%)',.501],'none'],
  gupp:['none','translate(-12%,-10%) rotate(-9deg)','translate(8%,8%) rotate(8deg)','translate(-8%,-8%) rotate(-7deg)','none'],
  hopp:['none','translateY(8%) scale(1.08,.9)','translateY(-32%) scale(.96,1.06)','translateY(6%) scale(1.06,.93)','translateY(-14%)','none'],
  kila:['none','translateX(-30%)','translateX(28%) scaleX(-1)','translateX(-18%)','none'],
  slingra:['none','translateX(-14%) skewX(14deg)','translateX(14%) skewX(-14deg)','translateX(-10%) skewX(10deg)','none'],
  gunga:['none','rotate(-16deg)','rotate(14deg)','rotate(-9deg)','none'],
  snurra:['none','rotate(180deg) scale(1.18)','rotate(360deg)'],
  flyg:['none','translate(-14%,-30%) rotate(-10deg)','translate(18%,-12%) rotate(9deg)','translate(-6%,10%) rotate(-5deg)','none'],
  upp:['none','translateY(8%)','translateY(-175%)',['translateY(175%)',.601],'none'],
  dyk:['none','translateY(-18%) rotate(12deg)','translateY(150%) rotate(-24deg)','translateY(-10%) rotate(8deg)','none'],
  blinka:['none','scaleY(.08)','none','none','scaleY(.08)','none'],
  bladdra:['none','scaleX(.1)','scaleX(-1)','scaleX(.1)','none'],
  fladdra:['none','scale(1.1,1.2) skewX(5deg)','scale(.95,.92) skewX(-5deg)','scale(1.08,1.18) skewX(4deg)','none'],
  vax:['none','scale(.35)','scale(1.22)','none'],
  gott:['none','scale(.86) rotate(-6deg)','scale(1.1) rotate(5deg)','scale(.9) rotate(-3deg)','none']
};
var WORD_MOVE={};
(function(m){for(var k in m)m[k].split(' ').forEach(function(w){WORD_MOVE[w]=k})})({
  kor:'BIL TÅG BUSS CYKEL',gupp:'BÅT ANKA PINGVIN',hopp:'FÅR KO GRIS HUND KATT GRODA KANIN HÄST BOLL LEJON',kila:'MUS SPINDEL SKO',slingra:'ORM FISK BLÄCKFISK',
  gunga:'APA ÖRA NALLE BJÖRN ELEFANT GIRAFF KROKODIL HATT KRONA MÅNE',snurra:'SOL',flyg:'UFO FJÄRIL FÅGEL PAPEGOJA HELIKOPTER FLYGPLAN ENHÖRNING',upp:'RAKET',
  dyk:'VAL DELFIN',blinka:'ÖGA',bladdra:'BOK',fladdra:'ELD VULKAN',vax:'ROS HUS BLOMMA HJÄRTA REGNBÅGE SKOLA SNÖGUBBE PRINSESSA IS',
  gott:'OST RIS BÄR ÄGG KAKA GLASS ÄPPLE PÄRON TÅRTA JORDGUBBE PANNKAKA'});
var picAnim=null;
function movePicture(word){
  var f=MOVES[WORD_MOVE[word]||'hopp'].map(function(x){
    var t=typeof x==='string'?x:x[0],k={transform:t,opacity:t.indexOf('175%')>=0?0:1};
    if(t!==x)k.offset=x[1];
    return k});
  if(f.length===5&&f[3].offset)f[2].offset=f[3].offset-.001; // utanför rutan: byt sida utan att synas
  picAnim=document.getElementById('word-image').animate(f,{duration:1300,easing:'ease-in-out'});
}

// ---------- Filmen "Så här gör du" ----------
// En hand visar den första uppgiften på riktiga knappar: lyssna, tryck på rätt svar.
// Sedan nollställs allt och barnet gör samma sak själv. Visas för varje spel och nivå: en gång per
// dag i förskoleläget (många delar platta), en enda gång per barn hemma. Och när man trycker på "?". Ett tryck var som helst hoppar över.
var filmId=0,filmBox=null;
var PAW='<svg viewBox="0 0 100 130"><path d="M31,62V21a13,13 0 0 1 26,0V54q4,-7 12,-5q6,1 7,7q5,-4 11,-1q6,3 6,10V88q0,24 -16,42H36Q30,108 14,92Q4,80 12,73q8,-6 19,5z" style="fill:var(--paw,#fff);stroke:var(--paw-kant,#33214d)" stroke-width="5" stroke-linejoin="round"/><path d="M57,56v16M76,59v14" style="stroke:var(--paw-streck,#33214d)" stroke-width="4" stroke-linecap="round"/><path d="M37,20a7,7 0 0 1 14,0v6h-14z" style="fill:var(--paw-nagel,#ffd9e4)"/></svg>';
function filmSeen(key,mark){
  try{
    var day=PRESCHOOL?new Date().toLocaleDateString('sv-SE'):'hemma',store=PRESCHOOL?'abcFilm':'abcFilmHemma';
    if(!PRESCHOOL)key=currentProfile+key;
    var o=JSON.parse(localStorage.getItem(store)||'{}');
    if(o.day!==day)o={day:day};
    if(mark){o[key]=1;localStorage.setItem(store,JSON.stringify(o))}
    return !!o[key];
  }catch(e){return false}
}
function stopFilm(){
  filmId++;
  if(!filmBox)return;
  filmBox.remove();filmBox=null;
  document.querySelectorAll('#letter-options .correct,#math-options .correct').forEach(function(b){b.classList.remove('correct')});
  // allt som handen "skrev" tas bort
  if(activeGame==='words'&&!wordLocked){wordTyped='';renderWordSlots(shuffledWords[wordIdx].word)}
  if(activeGame==='read'&&!readLocked){readTyped='';renderReadTyped()}
  if(activeGame==='math'&&!mathLocked)document.getElementById('math-problem').innerHTML=mathProblemHTML(mathTask,false);
}
async function film(){
  stopFilm();
  var game=activeGame,id=filmId;if(!game)return;
  filmSeen(game+level(),true);
  var box=filmBox=document.createElement('div');box.id='film';box.innerHTML='<div id="paw">'+PAW+'</div>';document.body.appendChild(box);
  box.onclick=function(e){
    stopFilm();voiceStop();
    var under=document.elementFromPoint(e.clientX,e.clientY),back=under&&under.closest('[aria-label="Tillbaka"]');
    if(back)back.click();
  };
  var paw=box.firstChild,scr=document.getElementById('screen-'+game),px=innerWidth*.55,py=innerHeight*1.05;
  function alive(){return id===filmId&&activeGame===game}
  // Varje väntan avbryter filmen om den stoppats under tiden
  async function wait(ms){await new Promise(function(r){setTimeout(r,ms)});if(!alive())throw 'stopp'}
  async function quiet(){var t=Date.now();do{await wait(80)}while((voiceBusy||('speechSynthesis' in window&&speechSynthesis.speaking))&&Date.now()-t<5000)}
  function at(x,y){return 'translate('+x+'px,'+y+'px)'}
  async function go(el){
    var q=el.getBoundingClientRect(),w=paw.offsetWidth,x=q.left+q.width/2-w*.44,y=q.top+q.height*.58,ms=Math.min(800,350+Math.hypot(x-px,y-py)*.7);
    paw.animate([{transform:at(px,py)},{transform:at(x,y)}],{duration:ms,easing:'ease-in-out',fill:'forwards'});
    px=x;py=y;await wait(ms+80);
  }
  async function press(el){
    await go(el);
    paw.firstChild.animate([{transform:'none'},{transform:'translateY(-9%) scale(.9)'},{transform:'none'}],{duration:360});
    el.animate([{transform:'none'},{transform:'scale(.9)'},{transform:'none'}],{duration:360});
    playClick();await wait(180);
  }
  function key(boxId,txt){return [].find.call(document.querySelectorAll('#'+boxId+' button'),function(b){return b.textContent.trim()===String(txt)})}
  try{
    await wait(700);await quiet();
    paw.style.opacity=1;
    var pic=document.getElementById(game==='words'?'word-image':'read-emoji');
    await press(game==='words'||game==='read'?pic.closest('button')||pic:scr.querySelector('.sound-btn'));
    ({letters:speakTargetLetter,words:speakCurrentWord,read:speakCurrentSentence,math:speakCurrentMath})[game]();
    await quiet();await wait(250);
    if(game==='letters'||game==='math'){
      if(game==='math'){
        // räkna bilderna högt när de är få
        var pics=[].filter.call(document.querySelectorAll('#math-visual .group span'),function(x){return !x.style.opacity});
        if(!mathTask.missing&&mathTask.op!=='×'&&pics.length===mathTask.answer&&pics.length<=6)for(var i=0;i<pics.length;i++){
          await go(pics[i]);pics[i].animate([{transform:'none'},{transform:'scale(1.35)'},{transform:'none'}],{duration:400});
          speakText(String(i+1),.7);await quiet();
        }
      }
      var b=key(game==='letters'?'letter-options':'math-options',game==='letters'?targetLetter:mathTask.answer);
      await press(b);b.style.animation='';b.classList.add('correct');playCorrect();
      if(game==='math')document.getElementById('math-problem').innerHTML=mathProblemHTML(mathTask,true);
      await wait(1200);
    }else{
      var text=game==='words'?shuffledWords[wordIdx].word:shuffledSentences[readIdx].text,n=game==='words'&&text.length<=4?text.length:3;
      for(var j=0;j<n;j++){
        if(text[j]===' '&&level()<=5){readTyped+=' ';continue} // mellanslag kommer av sig själv
        await press(key(game==='words'?'word-keyboard':'read-keyboard',text[j]===' '?'mellanslag':text[j]));
        if(text[j]!==' ')speakLetter(text[j]);
        if(game==='words'){wordTyped+=text[j];renderWordSlots(text)}else{readTyped+=text[j];renderReadTyped()}
        await wait(350);
      }
      if(n===text.length)playCorrect();
      await quiet();await wait(900);
    }
    stopFilm();if(window.bearWave)bearWave();
  }catch(e){if(e!=='stopp'){stopFilm();throw e}}
}

// ---------- Figuren som pratar ----------
// Munnen (.mun i figurens SVG) rör sig bara medan ett ljud faktiskt spelas. Björnbäret har björnen,
// de andra temana har en liten figur i spelens överkant. Tryck på den för att höra uppgiften igen.
function mouth(x,y,s,ink){ // ink = färgen på leendet när figuren är tyst
  return '<g transform="translate('+x+','+y+') scale('+s+')"><path class="le" d="M-19,0q19,19 38,0" stroke="'+ink+'" stroke-width="6" fill="none" stroke-linecap="round"/>'+
    '<g class="mun"><path d="M-19,-1q19,8 38,0q-2,26 -19,26q-17,0 -19,-26z" fill="#7a2e3a"/><path d="M-10,18q10,-10 20,0q-9,8 -20,0z" fill="#e9808a"/></g></g>';
}
function eyes(y,d,c){return '<circle cx="'+(50-d)+'" cy="'+y+'" r="5.5" fill="'+c+'"/><circle cx="'+(50+d)+'" cy="'+y+'" r="5.5" fill="'+c+'"/><circle cx="'+(52-d)+'" cy="'+(y-2)+'" r="1.9" fill="#fff"/><circle cx="'+(52+d)+'" cy="'+(y-2)+'" r="1.9" fill="#fff"/>'}
function cheeks(y,d,c){return '<ellipse cx="'+(50-d)+'" cy="'+y+'" rx="6" ry="4" fill="'+c+'"/><ellipse cx="'+(50+d)+'" cy="'+y+'" rx="6" ry="4" fill="'+c+'"/>'}
function talkFigure(){
  var h;
  if(window.robotHead) // Turbo: Robbo
    h='<path d="M50,16V8" stroke="#1d2340" stroke-width="5"/><circle cx="50" cy="8" r="6" fill="#ff5a4e" stroke="#1d2340" stroke-width="3"/><rect x="3" y="38" width="12" height="24" rx="4" fill="#c7d3e0" stroke="#1d2340" stroke-width="4"/><rect x="85" y="38" width="12" height="24" rx="4" fill="#c7d3e0" stroke="#1d2340" stroke-width="4"/>'+
      '<rect x="12" y="17" width="76" height="78" rx="20" fill="#ffd23f" stroke="#1d2340" stroke-width="5"/><rect x="22" y="28" width="56" height="30" rx="13" fill="#1d2340"/><circle cx="38" cy="43" r="7" fill="#5ff2ff"/><circle cx="62" cy="43" r="7" fill="#5ff2ff"/>'+mouth(50,69,.75,'#1d2340');
  else if(window.blobsCheer) // Squishy: lerfigur
    h='<defs><radialGradient id="tf" cx=".32" cy=".25" r=".9"><stop stop-color="#ffd9ea"/><stop offset=".45" stop-color="#ff9fcf"/><stop offset="1" stop-color="#e07ab4"/></radialGradient></defs><path d="M50,5C78,5 95,22 95,51C95,80 78,95 50,95C22,95 5,80 5,51C5,22 22,5 50,5z" fill="url(#tf)"/>'+eyes(43,17,'#3a2560')+cheeks(56,28,'#ff6fa8')+mouth(50,56,.75,'#3a2560');
  else if(window.bunnyHop) // Papper: kanin
    h='<g stroke="#e9dfd0" stroke-width="2"><ellipse cx="35" cy="22" rx="10" ry="21" fill="#fff" transform="rotate(-8 35 22)"/><ellipse cx="65" cy="22" rx="10" ry="21" fill="#fff" transform="rotate(8 65 22)"/><ellipse cx="50" cy="65" rx="37" ry="32" fill="#fff"/></g><ellipse cx="35" cy="23" rx="4.5" ry="14" fill="#ffc2d6" transform="rotate(-8 35 23)"/><ellipse cx="65" cy="23" rx="4.5" ry="14" fill="#ffc2d6" transform="rotate(8 65 23)"/>'+
      eyes(58,16,'#3a2a4a')+cheeks(69,26,'#ffc2d6')+'<ellipse cx="50" cy="66" rx="4" ry="3" fill="#ff7fa8"/>'+mouth(50,74,.6,'#3a2a4a');
  else // Klassisk: stjärna
    h='<path d="M50,6L62.5,33.5L92,37L70,57.5L76,87L50,72.5L24,87L30,57.5L8,37L37.5,33.5z" fill="#ffd95a" stroke="#ffd95a" stroke-width="9" stroke-linejoin="round"/>'+eyes(46,12,'#4a2f10')+cheeks(56,21,'#ffab5c')+mouth(50,56,.6,'#4a2f10');
  return '<svg viewBox="0 0 100 100">'+h+'</svg>';
}
if(typeof document!=='undefined')document.addEventListener('DOMContentLoaded',function(){
  if(typeof startGame==='undefined')return;
  var st=document.createElement('style');
  st.textContent='#film{position:fixed;inset:0;z-index:900;cursor:pointer}'+
    '#paw{position:absolute;left:0;top:0;width:clamp(64px,13vh,104px);opacity:0;filter:drop-shadow(0 5px 6px rgba(30,20,60,.35))}#paw svg{display:block;width:100%;overflow:visible}'+
    '.film-btn{width:clamp(38px,6.4vh,50px);height:clamp(38px,6.4vh,50px);margin-left:12px;font-family:Fredoka,"Lilita One",sans-serif;font-weight:700;font-size:clamp(1.1rem,3.2vh,1.6rem);flex-shrink:0}'+
    '.talk-fig{height:clamp(48px,8.6vh,72px);aspect-ratio:1;margin-left:14px;padding:0;flex-shrink:0;transition:transform .12s}.talk-fig:active{transform:scale(.92)}.talk-fig svg{display:block;width:100%;height:100%;overflow:visible}'+
    '.pic-orb,.pic-bubble{overflow:hidden}'+
    '.mun{opacity:0;transform-box:fill-box;transform-origin:50% 0}.talk .mun{opacity:1;animation:prata .42s linear infinite}.talk .le{opacity:0}'+
    '@keyframes prata{0%,100%{transform:scaleY(.35)}22%{transform:scaleY(1)}45%{transform:scaleY(.5)}70%{transform:scaleY(.85)}}';
  document.head.appendChild(st);
  var talkUntil=0;
  setInterval(function(){
    if((voiceEl&&!voiceEl.paused&&voiceEl.currentTime>0)||('speechSynthesis' in window&&speechSynthesis.speaking))talkUntil=Date.now()+180; // korta bokstavsljud ska också hinna synas
    document.body.classList.toggle('talk',Date.now()<talkUntil);
  },90);
  // läggs utanpå hjälpen i content.js
  var start=window.startGame,show=window.showScreen,press=window.wordKeyPress,round=window.initWordRound;
  window.startGame=function(mode){stopFilm();start.apply(this,arguments);if(!filmSeen(mode+level()))film()};
  window.showScreen=function(id){if(!GAME_LOCK[id])stopFilm();return show.apply(this,arguments)};
  window.wordKeyPress=function(){var was=wordLocked;press.apply(this,arguments);if(!was&&wordLocked)movePicture(shuffledWords[wordIdx].word)};
  window.initWordRound=function(){if(picAnim){picAnim.cancel();picAnim=null}return round.apply(this,arguments)};
  document.querySelectorAll('.game-top').forEach(function(t){
    var b=document.createElement('button');b.className=t.firstElementChild.className+' film-btn';b.textContent='?';b.setAttribute('aria-label','Visa hur man gör');
    b.onclick=film;t.firstElementChild.after(b);
    if(!document.getElementById('bear')){
      var f=document.createElement('button');f.className='talk-fig';f.innerHTML=talkFigure();f.setAttribute('aria-label','Lyssna igen');
      f.onclick=function(){({letters:speakTargetLetter,words:speakCurrentWord,read:speakCurrentSentence,math:speakCurrentMath})[activeGame]()};
      b.after(f);b=f;
    }
    b.style.marginRight='auto';
  });
});
