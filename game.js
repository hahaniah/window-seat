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

const room = document.getElementById('room');

function drawRoom() {
    room.querySelectorAll('.spot, .plant').forEach(el.remove());

    spots.forEach((s,i) => {
        const p = plants.find(pl => pl.spot === i);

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
