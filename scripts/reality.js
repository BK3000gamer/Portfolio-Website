//board
let board;
const rowCount = 30;
const colCount = 20;
const tileSize = 16;
const boardWidth = colCount * tileSize;
const boardHeight = rowCount * tileSize;
let context;
let finalScale

//map
let menuContainer;
let menuOpened = false;

//animations
let runSouthAnimationFrames = []
let runNorthAnimationFrames = []
let runWestAnimationFrames = []
let runEastAnimationFrames = []
let idleSouthAnimationFrame = new Image();
let idleNorthAnimationFrame = new Image();
let idleWestAnimationFrame = new Image();
let idleEastAnimationFrame = new Image();
const directionIdleAnimationFrame = {
    'N': idleNorthAnimationFrame,
    'S': idleSouthAnimationFrame,
    'E': idleEastAnimationFrame,
    'W': idleWestAnimationFrame,
}
let idleAnimationFrames = []
let animationFrames = idleAnimationFrames
const directionAnimations = {
    'O': idleAnimationFrames,
    'N': runNorthAnimationFrames,
    'S': runSouthAnimationFrames,
    'E': runEastAnimationFrames,
    'W': runWestAnimationFrames,
};
let runAnimationIndex = 0;

//character
let player;
let queuedDirection = null;

//inputs
const keysPressed = new Set();
const movementKeys = ["ArrowUp", "KeyW", "ArrowDown", "KeyS", "ArrowLeft", "KeyA", "ArrowRight", "KeyD"];
//update frames
let lastTime = 0;
let animAccumulator = 0;

window.onload = function () {
    board = document.getElementById("board");
    board.height = boardHeight;
    board.width = boardWidth;

    menuContainer = document.getElementById("menu")

    context = board.getContext("2d");

    context.imageSmoothingEnabled = false;

    resizeBoard();
    window.addEventListener("resize", resizeBoard);

    loadImages()
    loadMap()
    applyDirection('O')
    requestAnimationFrame(update);
    document.addEventListener("keydown", movePlayer);
    document.addEventListener("keyup", stopPlayer);
    document.addEventListener("keydown", openMenuKey);
}

function resizeBoard() {
    // figure out the largest integer scale that fits the window
    const scale = Math.floor(
        window.innerWidth / boardWidth
    );
    finalScale = Math.max(scale, 1); // never go below 1x

    board.style.width = boardWidth * finalScale + "px";
    board.style.height = boardHeight * finalScale + "px";
}

function loadImages() {
    //load run animations
    for (let i = 1; i < 5; i++) {
        let runSouthAnimationFrame = new Image();
        runSouthAnimationFrame.src = `assets/character/Character${i}.png`;
        runSouthAnimationFrames.push(runSouthAnimationFrame);
    }

    for (let i = 5; i < 9; i++) {
        let runNorthAnimationFrame = new Image();
        runNorthAnimationFrame.src = `assets/character/Character${i}.png`;
        runNorthAnimationFrames.push(runNorthAnimationFrame);
    }

    for (let i = 9; i < 11; i++) {
        let runWestAnimationFrame = new Image();
        runWestAnimationFrame.src = `assets/character/Character${i}.png`;
        runWestAnimationFrames.push(runWestAnimationFrame);
    }

    for (let i = 11; i < 13; i++) {
        let runEastAnimationFrame = new Image();
        runEastAnimationFrame.src = `assets/character/Character${i}.png`;
        runEastAnimationFrames.push(runEastAnimationFrame);
    }

    idleSouthAnimationFrame.src = `assets/character/Character2.png`
    idleNorthAnimationFrame.src = `assets/character/Character6.png`
    idleWestAnimationFrame.src = `assets/character/Character10.png`
    idleEastAnimationFrame.src = `assets/character/Character12.png`
    idleAnimationFrames.push(idleSouthAnimationFrame);
}

//tilemap
const tilemap = [
    "XDX                 ",
    "XPX                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "X X                 ",
    "XXX                 "
]
const walls = new Set();
const doors = new Set();
const rooms = new Set();
const menus = new Set();
const doorUrls = ['personal_projects.html']

let canvas

document.addEventListener("DOMContentLoaded", () => {
    canvas = document.getElementById("board");

    const resizeObserver = new ResizeObserver(entries => {})

    resizeObserver.observe(canvas);
});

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
                    idleAnimationFrames[0] = idleSouthAnimationFrame;
                    player = new Character(idleAnimationFrames[0], x, y, tileSize, tileSize, 'S');
                }
            }
        }
    }

    for (const [i, door] of [...doors].entries()) {
        door.url = doorUrls[i]
    }
}