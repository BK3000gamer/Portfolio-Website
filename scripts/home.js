//tilemap
const tilemap = [
    "                    ",
    "                    ",
    "                    ",
    "                    ",
    "      XXXXXXXX      ",
    "     X    P  CM     ",
    "      DB XXXA X     ",
    "      X X   DX      ",
    "       X            ",
    "                    ",
    "                    "
]
const walls = new Set();
const doors = new Set();
const rooms = new Set();
const menus = new Set();
const doorUrls = ['balcony.html', 'toilet.html']
const menuSites = [
    'http://localhost:63342/style.css/personal_projects.html', 'https://bk3000gamer.github.io/Portfolio-Website/personal_projects.html'
]

let canvas = document.getElementById("board");
let projects = document.getElementById("projects");
let contacts = document.getElementById("contacts");
let about = document.getElementById("about");
let intro = document.getElementById("intro");
let projects_window = document.getElementById("projects_window");

const resizeObserver = new ResizeObserver(entries => {
    for (let entry of entries) {
        projects.style.fontSize = `${entry.contentRect.height/50}px`;
        contacts.style.fontSize = `${entry.contentRect.height/50}px`;
        about.style.fontSize = `${entry.contentRect.height/50}px`;
        intro.style.fontSize = `${entry.contentRect.height/25}px`;
        projects_window.style.fontSize = `${entry.contentRect.width/90}px`;
        projects_window.style.width = `${entry.contentRect.width/2.5}px`;
        projects_window.style.height = `${entry.contentRect.width/2.5}px`;
    }
})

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
            else if (tilemapChar === 'A') {
                if (document.referrer === 'http://localhost:63342/style.css/toilet.html' || document.referrer === 'https://bk3000gamer.github.io/Portfolio-Website/toilet.html') {
                    idleAnimationFrames[0] = idleNorthAnimationFrame;
                    player = new Character(idleAnimationFrames[0], x, y, tileSize, tileSize, 'N');
                    console.log(player.lastDirection)
                }
            }
            else if (tilemapChar === 'B') {
                if (document.referrer === 'http://localhost:63342/style.css/balcony.html' || document.referrer === 'https://bk3000gamer.github.io/Portfolio-Website/balcony.html') {
                    idleAnimationFrames[0] = idleEastAnimationFrame;
                    player = new Character(idleAnimationFrames[0], x, y, tileSize, tileSize, 'E');
                    console.log(player.lastDirection)
                }
            }
            else if (tilemapChar === 'C') {
                if (menuSites.includes(document.referrer)) {
                    idleAnimationFrames[0] = idleWestAnimationFrame;
                    player = new Character(idleAnimationFrames[0], x, y, tileSize, tileSize, 'W');
                    console.log(player.lastDirection)
                }
            }
            else if (tilemapChar === 'M') {
                const menu = new Menu(x, y, tileSize, tileSize);
                menus.add(menu)
            }
            else if (tilemapChar === 'P') {
                if (player == null) {
                    player = new Character(idleAnimationFrames[0], x, y, tileSize, tileSize, 'S');
                }
            }
        }
    }

    for (const [i, door] of [...doors].entries()) {
        door.url = doorUrls[i]
    }
}
