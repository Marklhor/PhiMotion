// SPDX-License-Identifier: MPL-2.0
// Original landscape prints. Build each texture once, before the first scroll.
const skies = [
  ["#3683a0", "#ffdfa7", "#fff4cd", "#557e95", "#265973", "#133c53", "#092734"],
  ["#ed714c", "#ffce87", "#fff3c9", "#d9623f", "#a83b31", "#682739", "#301e31"],
  ["#6372ac", "#efb29b", "#fff3ca", "#8e77a2", "#4a5082", "#272f60", "#141d40"],
  ["#1e8487", "#ffdf9a", "#ffe29d", "#4a9993", "#1a7174", "#12515a", "#0c323f"],
];

export const prints = [
  ["Lac des cimes", 0, 0], ["Terres rouges", 1, 1],
  ["Cap des brumes", 2, 2], ["Forêt d’émeraude", 3, 3],
  ["Vallée du soir", 3, 1], ["Les aiguilles", 0, 2],
  ["Phare du nord", 2, 0], ["Canyon de jade", 1, 3],
  ["Crêtes ambrées", 0, 1], ["Pins au crépuscule", 3, 2],
  ["La mesa bleue", 1, 0], ["Dernier rayon", 2, 1],
];

export function illustrate(index) {
  const [, kind, tone] = prints[index];
  const colors = skies[tone];
  const [sky, light, sun, far, middle, near, ink] = colors;
  const canvas = document.createElement("canvas");
  canvas.width = 960;
  canvas.height = 800;
  const g = canvas.getContext("2d");
  g.scale(2, 2);
  let seed = 41 + index * 73;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function gradient(y, h, a, b) {
    const paint = g.createLinearGradient(0, y, 0, y + h);
    paint.addColorStop(0, a);
    paint.addColorStop(1, b);
    g.fillStyle = paint;
    g.fillRect(0, y, 480, h);
  }
  function shape(color, path) {
    g.fillStyle = color;
    g.fill(new Path2D(path));
  }
  function disc(x, y, r, color) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  function pine(x, y, h, col) {
    g.fillStyle = col;
    g.fillRect(x - h / 60, y - h * .74, h / 30, h * .77);
    for (let k = 0; k < 6; k++) {
      const t = y - h + k * h * .105, w = h * (.045 + k * .021);
      shape(col, `M${x} ${t}l${w} ${h*.28}l${-w} ${-h*.03}l${-w} ${h*.03}Z`);
    }
  }
  function ridge(y, amp, col, trees = 0) {
    const phase = rand() * 6;
    let path = "M0 400";
    for (let x = 0; x <= 485; x += 5) {
      const top = y + amp * (Math.sin(x/90 + phase) + .27*Math.cos(x/33) + rand()*.12);
      path += "L" + x + " " + top;
      if (trees) pine(x, top + 5, (rand() + .5) * trees, col);
    }
    shape(col, path + "L485 400Z");
  }
  const sx = [342, 184, 142, 288][kind] + (index > 3 ? rand()*100 - 50 : 0);
  gradient(0, 400, sky, light);
  disc(sx, 118, 79, sun + "18");
  disc(sx, 118, 62, sun + "20");
  disc(sx, 118, 49, sun);
  for (let i = 0; i < 11; i++) {
    const x = rand()*600-80, y = 30+rand()*133, w = 34+rand()*120;
    shape(sun+"62", `M${x} ${y}q${w*.22} -3 ${w*.38} -3q12 -10 28 -3q22 0 25 4l${w*.55} 2Z`);
  }
  for (let i = 0; i < 6; i++) {
    const x = (sx>250 ? 48 : 300)+rand()*121, y = 39+rand()*54, w = 3+rand()*7;
    shape(ink, `M${x} ${y}q${w*.4} -3 ${w} 1q${w*.6} -5 ${w} -4q${-w*.7} 1 ${-w} 7Z`);
  }
  ridge(169, 24, far);
  function sea(y) {
    gradient(y, 400-y, light, middle);
    for (let i = 0; i < 220; i++) {
      const glow = i%3 === 0;
      g.fillStyle = glow ? sun+"cc" : near+"42";
      g.fillRect(glow ? sx-24+rand()*42 : rand()*480, y+rand()*(400-y), 2+rand()*36, rand()*2);
    }
  }
  if (kind === 0) {
    const x = 130 + rand()*95;
    shape(middle, `M0 195L62 136 89 152 ${x} 59 239 138 250 129 310 184 380 147 480 201V320H0Z`);
    shape(near, `M${x} 59L239 138 250 129 318 194 307 216 218 175 232 202 175 137Z`);
    shape("#fff1da", `M${x} 59L${x+35} ${59+2765/(239-x)}L${x+13} 93 ${x+25} 130 ${x-4} 106 ${x-31} 149 ${x-20} 104 ${x-47} 130Z`);
    ridge(216, 26, near, 13);
    sea(239);
    shape(near, "M0 211L94 246 184 265 0 274ZM480 190L403 247 365 250 480 256Z");
    shape(ink, "M0 297L148 354 262 382 480 328V401H0Z");
    for (let i=0;i<32;i++) {
      const x = rand()*128;
      pine(x, 309+x*.36, (140-x)*(.38+rand()*.7), ink);
    }
    for (const x of [406,433,467]) pine(x, 355, 60+rand()*130, ink);
  } else if (kind === 1) {
    for (const [x,y,w,col] of [[10,133,61,far],[95,187,43,far],[326,86,87,middle],[266,143,27,middle],[451,119,76,middle]]) {
      shape(col,`M${x-w} 290L${x-4} ${y+48}l4 -48h${w}l7 90 44 112Z`);
      shape(near+"aa",`M${x+w*.57} ${y}h${w*.43}l7 90 44 112 -78 -40Z`);
      for(let j=1;j<=6;j++) {
        g.fillStyle=light+"47";
        g.fillRect(x+rand()*4,y+12*j,w*rand()*.6,rand()*4);
      }
    }
    ridge(250,28,middle);
    shape(light,"M196 247Q343 263 240 289T328 385L184 378Q110 316 221 289T196 247");
    ridge(347,37,near);
    ridge(389,28,ink);
    for (const [x,y,h] of [[78,346,146],[123,358,67],[425,392,74]]) {
      g.lineWidth=h/11; g.strokeStyle=ink; g.lineCap="round";
      g.stroke(new Path2D(`M${x} ${y}v${-h}M${x} ${y-h*.42}q${-h*.19} 0 ${-h*.19} ${-h*.15}v${-h*.17}M${x} ${y-h*.56}q${h*.16} 0 ${h*.16} ${-h*.12}v${-h*.14}`));
    }
  } else if (kind === 2) {
    sea(179);
    shape(middle, "M0 154L55 162 89 188 178 203 0 206Z");
    shape(near,"M480 168L382 180 345 198 308 194 232 246 304 267 198 307 360 355 480 342Z");
    shape(ink,"M480 199L413 217 362 291 326 307 380 337 212 385 124 400H480Z");
    shape(sun,"M323 199L331 108H351L361 197Z");
    shape("#d75239","M327 150H356L358 170H325ZM324 107V102H358V107ZM327 86L341 75 355 86Z");
    shape(ink,"M327 87H355V102H327ZM333 199V185H341V199Z");
    g.fillStyle=sun;g.fillRect(332,90,18,10);
    shape(sun,"M92 271L118 222V270ZM123 234L139 270H123Z");
    shape(ink,"M86 275H145L135 282H97Z");
    for(let i=0;i<32;i++)disc(rand()*220-25,389+rand()*31,8+rand()*24,ink);
  } else {
    ridge(188,37,middle,16);
    ridge(235,37,near,30);
    shape(light,"M204 224Q406 266 237 293T296 400H0Q31 314 192 290T204 224");
    ridge(360,35,ink,39);
    for(const x of [12,47,85,135,369,407,461])pine(x,402,100+rand()*220,ink);
  }
  const pixels=g.getImageData(0,0,960,800);
  for(let i=0;i<pixels.data.length;i+=4) {
    const grain=(rand()-.5)*16;
    for(let j=0;j<3;j++) pixels.data[i+j]+=grain;
  }
  g.putImageData(pixels,0,0);
  return {src:canvas.toDataURL("image/jpeg",.92),colors:[sky,light,near]};
}
