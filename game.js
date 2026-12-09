const spots = [
    { x: 70, y:230, where: 'sill'},
    { x: 190, y: 230, where: 'sill'},
    {x: 610, y: 100, where: 'top shelf'},
    {x: 740, y:100, where: 'top shelf'},
    {x: 610, y:270, where: 'low-shelf'},
    {x: 740, y: 270, where: 'low-shelf'},
    {x: 330, y: 540, where: 'floor'},
    { x: 470, y:540, where: 'floor'},
];
const plantTypes = {
    fern: { name: 'Fern', color: '#6a9a4a', lightMin: 20, lightMax: 55, thirst: 3 },
    cactus: {name: 'Cactus', color: '#4f7d3f', lightMin: 60, lightMax: 100, thirst: 0.8 },
    monstera: {name: 'Monstera', color: '#2f7a2e', lightMin: 40, lightMax: 75, thirst: 2, tip: 'bright but not direct'},
    pothos: { name: 'Pothos', color: '#7cba4f', lightMin: 10, lightMax: 80, thirst: 1.5, tip: 'easy, happy almost anywhere'},
    daisy: {name: 'Daisy', color: '#e3b23c', lightMin: 55, lightMax: 95, thirst: 2.5, tip: 'sunny spot, hungry for food'},
};
let plants = [
  { type: 'fern',   stage: 1, spot: 0, water: 70, food: 60, happy: 70, light: 0 },
  { type: 'cactus', stage: 3, spot: 4, water: 50, food: 60, happy: 70, light: 0 },
  { type: 'fern',   stage: 5, spot: 6, water: 70, food: 60, happy: 70, light: 0 },

];
plants.forEach(p => {
    p.grow = 0;
    p.sadTime = 0;
    p.dead = false;
});

let day =1;
let foodBags = 5;
let moving = false;
let money = 300;
let paused = false;
let earnedToday = 0;
let soldToday = 0;
let diedToday = 0;
const seedPrices = { fern: 60, cactus: 80, monstera: 120, pothos: 40, daisy: 100 };
const FOOD_PRICE = 40;
let orders = [];
const neighbours = ['Aunty from 3B', 'Cafe Downstairs', 'Uncle', 'My Friend', 'Office on the 2nd floot'];
let time = 7 *60;
const DAY_START = 7 * 60;
const SUNSET = 18 * 60;
const DAY_END = 22 * 60;

function formatTime(t) {
    let h = Math.floor(t/60);
    const m = t% 60;
    const ampm = h >= 12? 'PM' : 'AM';
     h = h % 12 || 12;
    return h + ':' + String(m).padStart(2, '0') + ' '+ ampm;
}
function getSun() {
    if (time>= SUNSET) return { p: 1, strength: 0, center: 0.9};
    const p = (time - DAY_START) / (SUNSET - DAY_START);
    return {
        p: p,
        strength: 0.3 + 0.7 * Math.sin(p*Math.PI),
        center: 0.1 + p * 0.8,
    };
}
function spotLight(s) {
    const sun = getSun();
    if (sun.strength <= 0) return 0;

    const px = s.x + 60;
    const py = s.y + 75;
    const t = (py - 70) /662;

    const topL = 60, topR = 303;
    const botL = 60 + (sun.center - 0.15) * 640;
    const botR = 60 + (sun.center + 0.15) * 640;

    const left = topL + (botL - topL) * t;
    const right = topR + (botR - topR) * t;

    if (px > left && px <right) return Math.round(100 * sun.strength);
    if (s.where === 'sill') return Math.round(35 * sun.strength); 
    return 10;
}
const clamp = (v) => Math.max(0, Math.min(100, v));

function updatePlants() {
    const sunUp = time < SUNSET;

    plants.forEach(p => {
        if (p.dead) return;
        const type = plantTypes[p.type];
        p.water = clamp(p.water - type.thirst);
        p.food = clamp(p.food -(p.type === 'daisy' ? 2:1));
        p.light = spotLight(spots[p.spot]);

        let waterScore = 100;
        if (p.water < 30) waterScore = p.water * 3.3;
        if (p.water > 90) waterScore = 100 - (p.water - 90) * 5;
        let foodScore = p.food > 20 ? 100 : p.food * 5;
        if (p.food > 90) foodScore = 100 - (p.food - 90) * 5;

        let target;
        if (sunUp) {
            let lightScore = 100;
            if (p.light < type.lightMin) lightScore = 100 - (type.lightMin - p.light) * 2;
            if (p.light > type.lightMax) lightScore = 100 - (p.light - type.lightMax) * 2;
            target = (waterScore + foodScore + clamp(lightScore)) / 3;
        } else {
            target = (waterScore + foodScore) / 2;
        }

        p.happy = clamp (p.happy + (target - p.happy) * 0.1);
        if (p.happy > 60 && p.stage < 5) {
            p.grow += (p.happy - 60) /20;
            if (p.grow >= 100) {
                p.stage++;
                p.grow = 0;
            }
        }
        if (p.happy < 20) p.sadTime++;
        else p.sadTime = 0;
        if (p.sadTime >=18) {
            p.dead = true;
            diedToday++;
        }
});
}
const room = document.getElementById('room');
const beam = document.getElementById('sunbeam');
const sunDot = document.getElementById('sun-dot');
const panel = document.getElementById('panel');
let picked = null;

function drawRoom() {
      room.querySelectorAll('.spot, .plant, .light-tag').forEach(el => el.remove());

    spots.forEach((s,i) => {
        const p = plants.find(pl => pl.spot === i);

        const tag = document.createElement('div');
        tag.className = 'light-tag';
        tag.textContent = 'light ' + spotLight(s);
        tag.style.left = s.x + 'px';
        tag.style.top = (s.y + 152) + 'px';
        room.appendChild(tag);

    if (!p) {
        const empty = document.createElement('div');
        empty.className= 'spot';
        empty.style.left = s.x + 'px';
        empty.style.top = s.y + 'px' ;
        if (moving) {
            empty.classList.add('can-move');
            empty.onclick = () => {
                picked.spot = i;
                picked.light = spotLight(s);
                moving = false;
                drawRoom();
                drawPanel();
            };
        }
        room.appendChild(empty);
        return;
    }
    const el = document.createElement('div');
    el.className = 'plant';
    el.style.left = s.x + 'px';
    el.style.top = s.y + 'px';
    if (p.dead) el.classList.add('dead');
    else if (p.happy < 40) el.classList.add('sad');
    if (p === picked) el.classList.add('picked');

    el.onclick = () => {
        picked = p;
        moving = false;
        drawRoom();
        drawPanel();
    };

    const img = document.createElement('img');
        img.src = 'art/' + p.type + '_' + (p.dead ? 'dead' : p.stage) + '.png';

    img.onerror = () => {
        img.remove();
        const h = 40+p.stage * 22;
        el.classList.add('no-art');
        el.style.height = h +'px';
        el.style.top = (s.y + 150 -h) + 'px';
        el.style.background = plantTypes[p.type].color;
        el.textContent=plantTypes[p.type].name + ' '+ p.stage;
    };
    el.appendChild(img);
    room.appendChild(el);
});
}
function updateSun() {
    const sun = getSun();
    sunDot.style.left = (sun.p * 100) + '%';
    sunDot.style.opacity = sun.strength > 0 ? 1: 0.2;
    beam.style.opacity = sun.strength;

    const l = (sun.center - 0.15) * 100;
    const r = (sun.center + 0.15) * 100;
    beam.style.clipPath = `polygon(0 0, 38% 0, ${r}% 100%, ${l}% 100%)`;
}
function bar (label, val, color) {
    val = Math.round(val);
    return `
    <div class="stat">
    <span>${label}</span>
    <div class="bar"><div style = "width:${val}%; background: ${color}"></div></div>
    <span>${val}</span>
    </div>`;
}
function drawPanel() {
    if(!picked) {
               panel.innerHTML = '<p id="no-pick">click a plant</p>' + ordersHtml();
        return;
    }
    
    const type = plantTypes[picked.type];
    if (picked.dead) {
        panel.innerHTML = `
        <h2>${type.name}</h2>
        <p class="small">it died :( too sad for too long </p>
        ${ordersHtml()}
        <div class = "btns"><button id="btn-clear">Clear pot</button></div>
        `;
        document.getElementById('btn-clear').onclick = clearPlant;
        return;
    }

  panel.innerHTML = `
    <h2>${type.name}</h2>
        <p class="small">stage ${picked.stage} of 5 · likes ${type.tip}</p>
    ${bar('Light', picked.light, '#e0a92e')}
    ${bar('Food', picked.food, '#b0793e')}
    ${bar ('Happy', picked.happy, '#5c8a3a')}
        ${picked.stage < 5 ? bar('Growth', picked.grow, '#8fd16a') : '<p class="small">fully grown!</p>'}
    <div class = "btns">
    <button id ="btn-water">Water</button>
    <button id= "btn-feed">Feed (${foodBags} left) </button>
    <button id= "btn-move">${moving ? 'Cancel' : 'Move'}</button>
    </div>
    <p class = "small">${moving ? 'click an empty spot to move it there': ''}</p>
     ${ordersHtml()}
    `;
    document.getElementById('btn-water').onclick = waterPlant;
    document.getElementById('btn-feed').onclick = feedPlant;
    document.getElementById('btn-move').onclick = toggleMove;
    hookSellButtons();
}
function waterPlant() {
        picked.water = clamp(picked.water + 30);
        drawPanel();
    }
    function feedPlant() {
        if (foodBags <= 0) return;
        foodBags--;
        picked.food = clamp (picked.food + 40);
        drawPanel();
    }
    function toggleMove () {
        moving = !moving;
        drawRoom();
        drawPanel();
    }
    function clearPlant() {
        plants = plants.filter(p1 => p1 !==picked);
        picked = null;
        drawRoom();
        drawPanel();
    }
        function rand(a, b) {
  return Math.floor(Math.random() * (b - a + 1)) + a;
}

function makeOrder() {
  const types = Object.keys(plantTypes);
  const minStage = rand(2, 4);
  return {
    who: neighbours[rand(0, neighbours.length - 1)],
    type: types[rand(0, types.length - 1)],
    minStage: minStage,
    pay: minStage * 150 + rand(0, 10) * 10, 
    dueDay: day + rand(2, 3),
  };
}


function fillOrders() {
  orders = orders.filter(o => o.dueDay >= day);
  while (orders.length < 3) orders.push(makeOrder());
}

function canSell(p, o) {
  return !p.dead && p.type === o.type && p.stage >= o.minStage;
}

function sellPlant(o) {
  money += o.pay;
  earnedToday += o.pay;
  soldToday++;
  plants = plants.filter(pl => pl !== picked); 
  orders = orders.filter(x => x !== o);
  picked = null;
  updateHud();
  drawRoom();
  drawPanel();
}

function updateHud() {
  document.getElementById('money').textContent = 'Rs ' + money;
}

function ordersHtml() {
  let html = '<h3>Orders</h3>';
  orders.forEach((o, i) => {
    const name = plantTypes[o.type].name;
    html += `
      <div class="order">
        <b>${o.who}</b>
        <span>${name}, stage ${o.minStage}+ · by day ${o.dueDay} · Rs ${o.pay}</span>
        ${picked && canSell(picked, o) ? `<button id="sell-${i}">Sell this one</button>` : ''}
      </div>`;
  });
  return html;
}

function hookSellButtons() {
  orders.forEach((o, i) => {
    const btn = document.getElementById('sell-' + i);
    if (btn) btn.onclick = () => sellPlant(o);
  });
}
function newPlant(type, spot) {
  return { type, stage: 1, spot, water: 60, food: 50, happy: 70, light: 0, grow: 0, sadTime: 0, dead: false };
}
function emptySpot() {
  for (let i = 0; i < spots.length; i++) {
    if (!plants.find(p => p.spot === i)) return i;
  }
  return -1;
}

function buySeed(type) {
  const spot = emptySpot();
  if (spot === -1 || money < seedPrices[type]) return;
  money -= seedPrices[type];
  plants.push(newPlant(type, spot));
  updateHud();
  drawRoom();
  drawEvening();
}

function buyFood() {
  if (money < FOOD_PRICE) return;
  money -= FOOD_PRICE;
  foodBags++;
  updateHud();
  drawEvening();
}

function startEvening() {
  paused = true;
  document.getElementById('evening').classList.remove('hidden');
  drawEvening();
}

function drawEvening() {
  const box = document.getElementById('evening-box');
  const full = emptySpot() === -1;

  let shop = '';
  Object.keys(seedPrices).forEach(type => {
    const cant = full || money < seedPrices[type];
    shop += `
      <div class="shop-row">
        <span>${plantTypes[type].name} seed</span>
        <button id="buy-${type}" ${cant ? 'disabled' : ''}>Rs ${seedPrices[type]}</button>
      </div>`;
  });
  shop += `
    <div class="shop-row">
      <span>Plant food (have ${foodBags})</span>
      <button id="buy-food" ${money < FOOD_PRICE ? 'disabled' : ''}>Rs ${FOOD_PRICE}</button>
    </div>`;

  box.innerHTML = `
    <h2>Day ${day} done!</h2>
    <div class="day-stats">
      <div><b>Rs ${earnedToday}</b><span>earned</span></div>
      <div><b>${soldToday}</b><span>sold</span></div>
      <div><b>${diedToday}</b><span>died</span></div>
    </div>
    <h3>Shop · you have Rs ${money}</h3>
    ${shop}
    ${full ? '<p class="small">no empty spots, sell or clear some plants first</p>' : ''}
    <button id="next-day">Start day ${day + 1}</button>
  `;

   Object.keys(seedPrices).forEach(type => {
    document.getElementById('buy-' + type).onclick = () => buySeed(type);
  });
  document.getElementById('buy-food').onclick = buyFood;
  document.getElementById('next-day').onclick = nextDay;
}

function nextDay() {
  day++;
  time= DAY_START;
  earnedToday = 0;
  soldToday= 0;
  diedToday = 0;
  fillOrders();
  paused =false;
  document.getElementById('evening').classList.add('hidden');
  document.getElementById('day-text').textContent = 'DAY ' + day;
  updateSun();
  drawRoom();
  drawPanel();
}

function tick() {
if(paused) return;
    time += 1;

    if (time >= DAY_END) {
        startEvening();
        return;
    }
    document.getElementById('clock').textContent = formatTime(time)
    document.getElementById('day-text').textContent = 'DAY ' + day;
    updateSun();

    if(time % 10===0) {
        updatePlants();
        drawRoom();
        drawPanel();
    }
}
fillOrders();
updateHud();
drawRoom();
updateSun();
drawPanel();
setInterval(tick, 200);
