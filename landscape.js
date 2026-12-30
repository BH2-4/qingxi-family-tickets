// 花窗外的青溪。每一层都使用相同的坐标，出游单可以带走整幅矢量画。
function landscape(afternoon) {
  let seed = 1713;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const repeat = (n, paint) => Array.from({length: n}, (_, i) => paint(i)).join('');
  const pick = colors => colors[Math.floor(rand() * colors.length)];
  const draw = (id, x, y, scale = 1, angle = 0, color = '') =>
    `<use href="#${id}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="${color || 'none'}"/>`;
  const woods = (x,y,width,count,depth,colors) => repeat(count,i => {
    const px = Math.round(x + width * i / count);
    const py = Math.round(y + rand() * 6 - depth * Math.sin(i / count * Math.PI));
    return draw('crown',px,py,(.4 + rand()*.62).toFixed(2),0,pick(colors));
  });
  const ripples = repeat(180, () => {
    const x = Math.round(430+rand()*1160), y = Math.round(180+rand()*124);
    const w = Math.round(rand()*45+4);
    return `<path stroke="${pick(['#faeac1','#fff9e5','#397f86','#ffedbf'])}" stroke-width="${(.4 + rand() * 1.4).toFixed(1)}" d="M${x} ${y}h${w}"/>`;
  });
  const sky = afternoon ? '#fbc899' : '#c8e0db';
  const water = afternoon ? '#f1b981' : '#a7d1c8';
  return `<svg class="landscape" viewBox="0 0 1600 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="白鹭在荷叶间停步，隔水望见曲桥与拾叶水榭">
  <defs>
    <linearGradient id="sky"><stop stop-color="#f6f1df" offset=".25"/><stop stop-color="${sky}" offset=".73"/><stop stop-color="#74aeb2" offset="1"/></linearGradient>
    <linearGradient id="warm" x2="0" y2="1"><stop stop-color="#f7efdd" stop-opacity="0"/><stop offset="1" stop-color="#ffe1b6"/></linearGradient>
    <linearGradient id="far" x2="0" y2="1"><stop stop-color="#79a5ad"/><stop offset="1" stop-color="#e4e6cd"/></linearGradient>
    <linearGradient id="near" x2="0" y2="1"><stop stop-color="#256879"/><stop offset="1" stop-color="#7fa89a"/></linearGradient>
    <linearGradient id="lake" x2=".1" y2="1"><stop stop-color="${water}"/><stop offset="1" stop-color="#49979c"/></linearGradient>
    <linearGradient id="sunpath" x2="0" y2="1"><stop stop-color="#fff3cc"/><stop offset="1" stop-color="#edc292" stop-opacity="0"/></linearGradient>
    <linearGradient id="cloud"><stop stop-color="#f7f1de" offset="0"/><stop stop-color="#f7f1de" offset=".19"/><stop stop-color="#f7f1de" stop-opacity=".92" offset=".29"/><stop stop-color="#f7f1de" stop-opacity="0" offset=".5"/></linearGradient>
    <linearGradient id="tip" x2="0" y2="1"><stop stop-color="#d54b34"/><stop offset=".7" stop-color="#ffac83"/><stop offset="1" stop-color="#ffdac3"/></linearGradient>
    <filter id="paper" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".51" numOctaves="3" seed="5"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <g id="crown">
      <path d="M-20 8q-11-10-3-15-2-9 6-9 1-8 7-7 3-8 11-4 11-4 14 6 8-1 9 8 6 4 3 9 6 8-4 13L0 15Z"/>
      <path d="m-14 3 6-9-2 9m6 4 7-23L1 2l13-11L5 7" fill="#0e4a51" opacity=".25"/>
      <path d="M-19-9l6-6m0-3 4-2m4-2 4-2m-4 10 6-6m4-2 3 3m-5 8 6-4m5 2 5 3" stroke="#ffe6a6" opacity=".5" fill="none" stroke-width="2"/>
    </g>
    <g id="petal"><path d="M0 1Q-14-11 0-36 13-13 0 1" fill="url(#tip)" stroke="#ffddc7" stroke-width=".8"/></g>
    <g id="flower">
      ${[-72,-46,-25,0,24,44,74].map(a=>draw('petal',0,0,1,a)).join('')}
      <path d="M-15-9q12-14 30 0Z" fill="#efac30"/>
      ${[-64,-30,0,32,62].map(a=>draw('petal',0,1,.62,a)).join('')}
    </g>
    <g id="pad">
      <path d="M-62 1Q-74-14-36-15q15-9 35-4 37-4 49 5 32 1 17 12L6 0 50 5q-12 9-34 6-18 7-36 2-25 3-42-12"/>
      <path d="M-61 1q-5-8 4-10m21-5q24-6 36-5 50 4 58 10M-50-7l49 6-24-12M-44 4l45-5 18-14M-9 10 1 0l13 8" fill="none" stroke="#caca83" stroke-width="1.4" opacity=".64"/>
    </g>
    <g id="leaf"><path d="M0 0Q7-35 56-49 32-13 0 0"/><path d="M0 0Q20-24 49-44" stroke="#aea768" stroke-width="1" fill="none"/></g>
    <g id="grass"><path d="M0 0q-10-67-45-102Q-3-73 1-14q-4-106 20-125Q6-111 4-21q9-63 44-81Q17-68 6 0M1-32Q-1-82-26-143q23 22 29 82Z"/></g>
    <g id="heron">
      <path d="M56 31 46 65l4 54m-24-88 1 41-30 32 20 7" fill="none" stroke="#132f40" stroke-width="4.6" stroke-linecap="round"/>
      <path d="m51 116-19 3 26 2m-62-17-14-6 24 2" fill="none" stroke="#ddaa48" stroke-width="3"/>
      <path d="M-26 25C-59 3-42-29-17-58S-20-96-42-98L-49-110C3-116 22-82-9-49c-21 25-17 38 5 32C40-42 74-1 122 17l-34 3 16 8-37-2q-51 35-93-1" fill="#fffcdf"/>
      <path d="M-35 15c-14-29 37-63 35-89 17 42-62 78 35 101l-9 12q-42 3-61-24" fill="#c6ddcd"/>
      <path d="M8-9C45-30 71 4 105 13L74 9 97 21 64 17 83 27Q35 27 8-9" fill="#dee6cc"/>
      <path d="M20-8 70 9 34-7 61-1m-49 2 35 18M-30 9Q-43 0-24-29" fill="none" stroke="#adc8be" stroke-width="1.6"/>
      <path d="M-71-100q13-32 50-14l16 4-14 2q14 7 22 19-24-17-56-10Z" fill="#fffbe5"/>
      <path d="m-69-105-57 16 67-8 10-8Z" fill="#e4a036"/>
      <path d="m-122-90 58-12-4 5Z" fill="#925222"/>
      <circle cx="-55" cy="-106" r="4" fill="#e7a536"/><circle cx="-55" cy="-106" r="2" fill="#102e3c"/>
      <path d="M-44-116q42-7 67 20m-54-15Q8-110 24-87" stroke="#fff9db" stroke-width="1.6" fill="none"/>
    </g>
    <g id="fly"><path d="M-26-7q14-3 25 8Q9-16 30-15 11-11 1 6L-5 5Q-10-4-26-7Z"/></g>
    <g id="hall">
      <path fill="#fbe8bb" d="M-55-49H55V1H-55Z"/>
      <path fill="#22404c" d="M-47-47h15v41h-15Zm22 0h15v41h-15Zm19 0H6v41H-6Zm16 0h15v41H10Zm22 0h15v41H32Z"/>
      <path d="M-57 0v-47M57 0v-47M-28 0v-47M28 0v-47M0 0v-47M-64-4H64M-65-14H65M-60-41H60" stroke="#bc4b27" stroke-width="4"/>
      <path d="M-83-67Q-45-49 0-99 37-54 83-67L63-46H-62Z" fill="#14334b"/>
      <path d="M-75-62Q-39-52 0-95 41-55 71-62L6-55Z" fill="#486977"/>
      <path d="m-63-50 125 1M0-104v11m0-1q-15 25-54 38m54-38v38m0-38q17 29 55 38" stroke="#d5ac65" stroke-width="2" fill="none"/>
      <path d="M-70-18h140M-74 0H74" stroke="#fbe3b8" stroke-width="3"/>
      <path d="M-69 2H69" stroke="#224352" stroke-width="5"/>
    </g>
  </defs>
  <path fill="url(#sky)" d="M0 0h1600v320H0z"/>
  <path fill="url(#warm)" d="M0 0h1600v200H0z"/>
  <circle cx="${afternoon ? 967 : 925}" cy="${afternoon ? 106 : 79}" r="51" fill="${afternoon ? '#df6138' : '#f39762'}"/>
  <g fill="#fff5d7" opacity=".7">
    <path d="M573 75q87-12 118-8t102-1l-30 8 137 4-237 6 30-6ZM905 107l129-10-26 7 93 3-119 6Zm65-60 184-3-56 6Z"/>
  </g>
  <path d="M214 168q241 3 356-44c44-16 70-45 92-44 29 4 27 25 61 19 84-8 68 68 188 47 58-12 106-92 147-81 24 1 45-52 78-42 31 12 48 65 99 47 32-12 41-60 101-53 65 8 61 76 155 44L1600 0v207H214Z" fill="url(#far)"/>
  <path d="M941 146q73-61 114-77l-19 23 18-10-45 56m63-52 55-54-7 30 17-24-23 41 13-7-52 61M602 124l59-43-22 33 20-8-22 21Z" fill="#f2eccd" opacity=".42"/>
  <path d="M1002 86q110-13 198-6l-88 8 101 4-208 11-166-2 114-8ZM646 115l147-14-20 10 107-1-160 15Z" fill="#f7edd8" opacity=".5"/>
  <path d="M333 183q267-13 346-50 33-21 87-5 96 39 148 30c85-12 106-61 153-46 55 17 90-70 125-64 29 3 23 80 103 26 69-49 81 34 155-9l150 70v62H333Z" fill="url(#near)"/>
  <path d="M1042 146q111-43 143-93l-6 21 11-8-28 59 11-9-24 32m-515 8 82-34-11 13 16-6-38 31Z" fill="#cad3ac" opacity=".45"/>
  <path d="M1046 185Q1220 88 1274 91t160-57L1600 5v181Z" fill="#245767"/>
  ${woods(1010,174,600,56,65,['#236265','#2b6766','#306c65','#548879','#1d505c'])}
  <path fill="url(#lake)" d="M0 179h1600v141H0z"/>
  <path fill="url(#sunpath)" d="M798 180h244l-90 29 140 81-391 6 190-97Z"/>
  <g opacity=".7" fill="none" stroke-linecap="round">${ripples}</g>
  <path d="m517 183 273-6 115 6-150 6Z" fill="#5c8070"/>
  ${woods(530,176,240,22,22,['#447f69','#49867b','#7d9f6b','#477973','#6c995d'])}
  ${draw('hall',675,179,.65)}
  <path d="M621 194q99-46 172-4l-41 7-7-9-47 1 42 6-92 6Zm429-10q108-56 327-45l223 8v88l-347-24-100-2 66-8Z" fill="#1d5058"/>
  <path d="M951 187C999 187 1025 133 1081 132s73 50 130 55v9h-76c-2-58-107-56-110 0h-74Z" fill="#f3d6a3"/>
  <path d="M1025 196c3-56 108-57 110 0h-9c-15-46-84-39-89 0Zm-4 0H951v-5h70m115 0h75v5h-75Z" fill="#7b6b5b"/>
  <path d="M957 180c42 0 66-55 124-55s78 55 123 55" stroke="#8d5536" fill="none" stroke-width="3"/>
  <path d="M983 181v-13m19 3v-15m20 2v-15m18 6v-17m20 10v-18m21 16v-20m21 22v-18m20 26v-17m21 27v-18m20 30v-17m19 28v-16" stroke="#975730" stroke-width="3"/>
  <path d="M1031 202q25 50 99-1l-31 3 13 3-24 6 12 4h-46l26-5-35-5 8-6Z" fill="#eace9e" opacity=".58"/>
  ${draw('hall',1208,180,.84)}
  ${woods(1255,178,340,30,32,['#103749','#164c54','#22665c','#477457','#7d964b'])}
  ${woods(1149,185,57,6,7,['#557a50','#ad9a49','#c07935'])}
  <g transform="translate(852 222) scale(.93)">
    <path d="M-73 2Q-31 18 62 5L80-5 62 14-42 17Z" fill="#3c3931"/>
    <path d="M-57 9q74 9 119-1" fill="none" stroke="#da8d43" stroke-width="3"/>
    <path d="M-19 9q3-30 19-30h30Q49-20 48 8Z" fill="#193948"/>
    <path d="M-14 9Q-2-45 11 9m2-21Q20-2 19 9m5-23q7 12 7 23" fill="#ffc571" stroke="#c49755" stroke-width="2"/>
    <path fill="#1b4144" d="M-18-13q7-11 16-11h32q9 1 14 11Z"/>
    <path d="m-39-7 6-3 9 18h-16Z" fill="#df5830"/><circle cx="-37" cy="-13" r="5" fill="#42392e"/>
    <path d="m-50-13 13-10 12 7Z" fill="#ecb754"/>
    <path d="m-64 18 40-29" stroke="#594233" stroke-width="2.5"/>
    <path d="m-48 21 94-1-8 3 10 2-66 1 14 3-25 1" fill="#2c6264" opacity=".67"/>
  </g>
  ${draw('fly',803,55,.71,-7,'#163d50')}${draw('fly',838,29,.53,19,'#163d50')}${draw('fly',769,35,.35,-7,'#163d50')}
  <path fill="url(#cloud)" d="M0 0h1600v320H0z"/>
  <path d="M0 300c174-21 314 23 507-5 135-19 141-52 220-55-47 16-82 48-168 56l183 24H0Z" fill="#94b9a2" opacity=".55"/>
  <path d="M0 182q23 85 145 106l-42-2 69 14 228 10-35 10H0Z" fill="#2b6b68"/>
  ${draw('grass',6,298,.91,7,'#154c53')}${draw('grass',64,316,.8,-12,'#446f53')}
  ${draw('pad',156,307,1.1,3,'#477d64')}${draw('pad',72,294,.8,4,'#789650')}
  ${draw('flower',90,290,.81,18)}
  ${draw('pad',430,320,.7,-4,'#609375')}${draw('pad',682,303,.7,0,'#38746a')}
  <path fill="none" stroke="#ffe7b8" stroke-width="1.8" d="M1247 296q100 8 151 0m-142-5q49-6 121 0"/>
  ${draw('grass',1518,281,1.65,12,'#1e4c4d')}
  ${draw('grass',1493,286,1.08,-10,'#658353')}
  ${draw('grass',1592,289,1.66,-6,'#276253')}
  ${draw('heron',1304,171,.99)}
  <path d="M1600-5Q1428-7 1366 62q92-42 164-28l-25 39 95-44Z" fill="#163e42"/>
  ${repeat(29,i=>draw('leaf',1414+Math.round(i*7),25+Math.round(10*Math.sin(i)),(.65+rand()*.9).toFixed(2),Math.round(81+rand()*146),pick(['#315d45','#1c5148','#133e43','#426842','#6a8548'])))}
  ${repeat(17,i=>draw('pad',850+Math.round(rand()*770),261+Math.round(rand()*61),(.4+rand()*.96).toFixed(2),Math.round(rand()*10-5),pick(['#11444b','#15594f','#347157','#4c815d','#64905e'])))}
  <path d="M1116 302q8-28-12-59m14 55q14-43 41-67m339 40q-7-48 22-74" fill="none" stroke="#2d574b" stroke-width="3"/>
  ${draw('flower',1106,244,.91,-12)}${draw('flower',1159,232,.52,23)}${draw('flower',1520,200,1.34,13)}
  ${draw('pad',1100,304,1.47,-6,'#194f4b')}${draw('pad',1449,316,1.06,2,'#19574a')}
  ${draw('grass',1582,345,1,1,'#0d3641')}${draw('grass',1419,366,.9,7,'#154b4b')}
  <rect width="1600" height="320" filter="url(#paper)" opacity=".18" style="mix-blend-mode:multiply"/>
  </svg>`;
}
