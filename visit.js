const visit = {
  "slots": [
    {
      "name": "上午",
      "start": "09:00",
      "stops": [
        "birds",
        "pond",
        "print"
      ]
    },
    {
      "name": "下午",
      "start": "14:00",
      "stops": [
        "print",
        "pond",
        "birds"
      ]
    }
  ],
  "stops": {
    "birds": {
      "name": "听鹭台",
      "title": "芦苇后面找白鹭",
      "text": "到木屏风前，从高低两个观察窗往浅滩看。比一比，白鹭飞起来时脖子是弯着还是伸直的？"
    },
    "pond": {
      "name": "曲荷桥",
      "title": "沿着荷塘找倒影",
      "text": "在桥心找一圈完整的桥洞倒影，再到柳树下的长凳歇脚。桥东侧可以接水，也有洗手间。"
    },
    "print": {
      "name": "拾叶水榭",
      "title": "做一张叶脉明信片",
      "text": "挑一片水榭备好的落叶，垫在纸下，用蜡笔侧面轻轻扫出叶脉。纸和蜡笔已含在门票里。"
    }
  }
};

// 依次标出相邻两站之间的步行距离，下午沿同一环线反向走。
function routeStrip(index) {
  const points = ['gate', ...visit.slots[index].stops, 'gate'];
  const distances = [300, 450, 350, 500];
  if (index === 1) distances.reverse();
  const marks = {
    gate: '<path d="M-23 21h46M-16 19v-39m32 39v-39M-23-9h46" stroke="#a75031" stroke-width="4"/><path d="M-31-24q30 8 62 0l-7 10h-48Z" fill="#1c4955"/><path d="M-10-16h20v11h-20Z" fill="#d9963e"/><g fill="#bd5431"><circle cx="-19" cy="0" r="4"/><circle cx="19" cy="0" r="4"/></g>',
    pond: '<path d="M-36 14Q0-45 36 14H18Q0-14-18 14Z" fill="#d39659"/><path d="M-35 8Q0-50 35 8m-62-6v-9m12 1v-13M0-11v-14m15 19v-13M27 2v-9" stroke="#805037" stroke-width="2.5" fill="none"/><path d="M-33 18h66m-49 5h32" stroke="#377a79" stroke-width="2.8"/>',
    print: '<path d="M-19 19v-32m38 32v-32M-7 19v-32M7 19v-32M-25 8h50" stroke="#b85434" stroke-width="4"/><path d="M-32-17Q-18-10 0-31q17 20 32 14l-8 10h-48ZM-27 16h54v5h-54Z" fill="#1c4955"/><circle cx="0" cy="-2" r="4" fill="#e6a23c"/>',
    birds: '<path d="M-12 21h30M0 21 1 8m5 0 4 12" stroke="#1b4147" fill="none" stroke-width="2.8"/><path d="M-18-23q14-9 16 1 1 5-6 12-8 12 4 7Q11-11 24 6q-34 11-41-4-2-8 9-21Z" fill="#fffdef" stroke="#2f605b" stroke-width="1.7"/><path fill="#bd602e" d="m-17-25-13 6 15-2Z"/><circle cx="-13" cy="-23" r="1.8" fill="#1c4654"/>'
  };
  const links = distances.map((distance, i) =>
    `<g transform="translate(${119 + i * 148} 45)">
      <path d="M-38 2q38 16 76 0" fill="none" stroke="#679086" stroke-dasharray="5 4" stroke-width="2"/>
      <path d="M32-1 43 1 35 9Z" fill="#397568"/>
      <text y="-6" font-size="17">${distance} 米</text>
    </g>`).join('');
  const spots = points.map((point,i) =>
    `<g transform="translate(${45 + i * 148} 42)">
      <circle fill="${point === 'gate' ? '#f1e4cd' : '#d8e8df'}" r="32"/>${marks[point]}
      <text y="58" font-size="19" font-weight="600">${point === 'gate' ? '南门' : visit.stops[point].name}</text>
    </g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 682 112" class="strip" text-anchor="middle" fill="#164650" role="img"
    aria-label="${index === 0 ? '从南门到听鹭台300米，到曲荷桥450米，到拾叶水榭350米，返回南门500米' : '从南门到拾叶水榭500米，到曲荷桥350米，到听鹭台450米，返回南门300米'}">${links}${spots}</svg>`;
}
