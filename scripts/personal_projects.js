//tilemap
const tilemap = [
    "                    ",
    "                    ",
    "                    ",
    "  XXXXXXXXXXXXXXXX  ",
    " X                X ",
    " DP               X ",
    " X                X ",
    "  XXXXXXXXXXXXXXXX  ",
    "                    ",
    "                    ",
    "                    "
]
const walls = new Set();
const doors = new Set();
const menus = new Set();
const doorUrls = ['index.html']

let canvas = document.getElementById("board");

const resizeObserver = new ResizeObserver(entries => {})

resizeObserver.observe(canvas);

function loadMap() {
    walls.clear();
    doors.clear();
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
}