//tilemap
const tilemap = [
    "                    ",
    "                    ",
    "                    ",
    "  XXRXXXRXXXRXXXRX  ",
    " X                X ",
    " DP               X ",
    " X                X ",
    "  XRXXXRXXXRXXXRXX  ",
    "                    ",
    "                    ",
    "                    "
]
const walls = new Set();
const doors = new Set();
const rooms = new Set();
const menus = new Set();
const doorUrls = ['index.html']
const roomUrls = ['reality.html']

let canvas = document.getElementById("board");

const resizeObserver = new ResizeObserver(entries => {})

resizeObserver.observe(canvas);

function loadMap() {
    walls.clear();
    doors.clear();
    rooms.clear();
    menus.clear();

    for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < colCount; c++) {
            const row = tilemap[r];
            const tilemapChar = row[c];

            const x = c * tileSize;
            const y = r * tileSize;

            if (tilemapChar === 'X') {
                const wall = new Block(x, y, tileSize, tileSize)
                walls.add(wall);
            }
            else if (tilemapChar === 'D') {
                const door = new Door(x, y, tileSize, tileSize)
                doors.add(door);
            }
            else if (tilemapChar === 'R') {
                const room = new Door(x, y, tileSize, tileSize)
                rooms.add(room);
            }
            else if (tilemapChar === 'P') {
                if (player == null) {
                    idleAnimationFrames[0] = idleEastAnimationFrame;
                    player = new Character(idleAnimationFrames[0], x, y, tileSize, tileSize, 'E');
                }
            }
        }
    }

    for (const [i, door] of [...doors].entries()) {
        door.url = doorUrls[i]
    }

    for (const [i, room] of [...rooms].entries()) {
        room.url = roomUrls[i]
    }
}