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
};
let plants = [
  { type: 'fern',   stage: 1, spot: 0, water: 70, food: 60, happy: 70, light: 0 },
  { type: 'cactus', stage: 3, spot: 4, water: 50, food: 60, happy: 70, light: 0 },
  { type: 'fern',   stage: 5, spot: 6, water: 70, food: 60, happy: 70, light: 0 },
];

let day =1;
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
        const type = plantTypes[p.type];
        p.water = clamp(p.water - type.thirst);
        p.food = clamp(p.food -1);
        p.light = spotLight(spots[p.spot]);

        let waterScore = 100;
        if (p.water < 30) waterScore = p.water * 3.3;
        if (p.water > 90) waterScore = 100 - (p.water - 90) * 5;
        const foodScore = p.food > 20 ? 100 : p.food * 5;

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
        tag.textContent = 'light' + spotLight(s);
        tag.style.left = s.x + 'px';
        tag.style.top = (s.y + 152) + 'px';
        room.appendChild(tag);

    if (!p) {
        const empty = document.createElement('div');
        empty.className= 'spot';
        empty.style.left = s.x + 'px';
        empty.style.top = s.y + 'px' ;
        room.appendChild(empty);
        return;
    }
    const el = document.createElement('div');
    el.className = 'plant';
    el.style.left = s.x + 'px';
    el.style.top = s.y + 'px';
    if (p.happy <40) el.classList.add('sad');
    if (p === picked) el.classList.add('picked');

    el.onclick = () => {
        picked = p;
        drawRoom();
        drawPanel();
    };

    const img = document.createElement('img');
    img.src = 'art/' + p.type + '_' + p.stage + '.png';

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
        panel.innerHTML = '<p id="no-pick">click a plant</p>';
        return;
    }
    const type = plantTypes[picked.type];
  panel.innerHTML = `
    <h2>${type.name}</h2>
    <p class="small">stage ${picked.stage} of 5 · likes light ${type.lightMin}-${type.lightMax}</p>
    ${bar('Water', picked.water, '#4f8fd6')}
    ${bar('Light', picked.light, '#e0a92e')}
    ${bar('Food', picked.food, '#b0793e')}
    ${bar('Happy', picked.happy, '#5c8a3a')}
  `;
}

function tick() {
    time += 1;

    if (time >= DAY_END) {
        day++;
        time = DAY_START;
    }
    document.getElementById('clock').textContent = formatTime(time)
    document.getElementById('day-text').textContent = 'DAY' + day;
    updateSun();

    if(time % 10===0) {
        updatePlants();
        drawRoom();
        drawPanel();
    }
}
drawRoom();
updateSun();
drawPanel();
setInterval(tick, 200);
