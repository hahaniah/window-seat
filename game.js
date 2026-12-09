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
    fern: { name: 'Fern', color: '#6a9a4a'},
};
let plants = [
    { type: 'fern', stage: 1, spot: 0},
    {type: 'fern', stage: 3, spot: 4},
    {type: 'fern', stage: 5, spot: 6},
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

    const room = document.getElementById('room');
    const beam = document.getElementById('sunbeam');
    const sunDot = document.getElementById('sun-dot');

}
const room = document.getElementById('room');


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
drawRoom();
