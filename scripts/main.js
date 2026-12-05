
function update(timestamp) {
    if (lastTime === 0) lastTime = timestamp; // skip the bogus first delta
    const delta = timestamp - lastTime;
    lastTime = timestamp;

    animAccumulator += delta;

    move(delta);
    followPlayers()

    if (isPlayerAligned() && queuedDirection !== null && queuedDirection !== player.direction) {
        applyDirection(queuedDirection);
    }

    if (animAccumulator >= 166.66) {
        animatePlayer();
        animAccumulator -= 166.66;
    }

    draw()
    requestAnimationFrame(update);
}

function move(delta) {
    const distance = 40 * (delta / 1000);

    player.x += player.velocityX !== 0 ? Math.sign(player.velocityX) * distance : 0;
    player.y += player.velocityY !== 0 ? Math.sign(player.velocityY) * distance : 0;

    if (menuOpened) {
        player.x = Math.round(player.x / tileSize) * tileSize;
        player.y = Math.round(player.y / tileSize) * tileSize;
        player.velocityX = 0;
        player.velocityY = 0;
    }

    if (player.velocityX !== 0) {
        const targetX = player.x + Math.sign(player.velocityX) * distance;
        const gridLineX = Math.sign(player.velocityX) > 0
            ? Math.ceil((player.x + 0.001) / tileSize) * tileSize
            : Math.floor((player.x - 0.001) / tileSize) * tileSize;

        // clamp so we never overshoot the next grid line
        player.x = Math.sign(player.velocityX) > 0
            ? Math.min(targetX, gridLineX)
            : Math.max(targetX, gridLineX);
    }

    if (player.velocityY !== 0) {
        const targetY = player.y + Math.sign(player.velocityY) * distance;
        const gridLineY = Math.sign(player.velocityY) > 0
            ? Math.ceil((player.y + 0.001) / tileSize) * tileSize
            : Math.floor((player.y - 0.001) / tileSize) * tileSize;

        player.y = Math.sign(player.velocityY) > 0
            ? Math.min(targetY, gridLineY)
            : Math.max(targetY, gridLineY);
    }

    for (let wall of walls.values()) {
        if (collision(player, wall)) {
            // revert fully to last aligned position on collision
            player.x = Math.round(player.x / tileSize) * tileSize;
            player.y = Math.round(player.y / tileSize) * tileSize;
            break;
        }
    }

    for (let door of doors.values()) {
        if (collision(player, door)) {
            window.location.href = door.url
            player.x = Math.round(player.x / tileSize) * tileSize;
            player.y = Math.round(player.y / tileSize) * tileSize;
            break;
        }
    }

    for (let room of rooms.values()) {
        if (collision(player, room)) {
            window.location.href = room.url
            player.x = Math.round(player.x / tileSize) * tileSize;
            player.y = Math.round(player.y / tileSize) * tileSize;
            break;
        }
    }

    for (let map of menus.values()) {
        if (collision(player, map)) {
            menuContainer.classList.add('open');
            menuOpened = true;
            player.x = Math.round(player.x / tileSize) * tileSize;
            player.y = Math.round(player.y / tileSize) * tileSize;
            break;
        }
    }
}

function draw() {
    context.clearRect(0, 0, boardWidth, boardHeight);
    context.drawImage(player.image, Math.round(player.x), Math.round(player.y - 4), player.width, player.height);
}

function animatePlayer() {
    player.image = animationFrames[runAnimationIndex];
    if (animationFrames.length > 0) {
        runAnimationIndex++;
        runAnimationIndex %= animationFrames.length;
    }
    else {
        runAnimationIndex = 0;
    }
}

function isTypingTarget(el) {
    if (!el) return false;
    return (
        el.isContentEditable ||
            ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)
    );
}

function movePlayer(e) {
    if (isTypingTarget(e.target)) return; // ignore typing
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!movementKeys.includes(e.code)) return;

    e.preventDefault();
    if (e.repeat) return; // ignore OS key-repeat events entirely

    keysPressed.add(e.code)

    if (e.code === "ArrowUp" || e.code === "KeyW") {
        queuedDirection = 'N';
    }
    else if (e.code === "ArrowDown" || e.code === "KeyS") {
        queuedDirection = 'S';
    }
    else if (e.code === "ArrowRight" || e.code === "KeyD") {
        queuedDirection = 'E';
    }
    else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        queuedDirection = 'W';
    }

    if (player.direction === 'O' && isPlayerAligned()) {
        applyDirection(queuedDirection);
    }
}

function stopPlayer(e) {
    keysPressed.delete(e.code)

    if (!movementKeys.includes(e.code)) return;

    const stillHeld = [...keysPressed].filter(k => movementKeys.includes(k));
    if (stillHeld.length === 0) {
        queuedDirection = 'O';
    }
    else {
        const codeToDirection = {
            "ArrowUp": 'N', "KeyW": 'N',
            "ArrowDown": 'S', "KeyS": 'S',
            "ArrowRight": 'E', "KeyD": 'E',
            "ArrowLeft": 'W', "KeyA": 'W',
        };
        queuedDirection = codeToDirection[stillHeld[stillHeld.length - 1]];
    }
}

function collision(a, b) {
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y;
}

function isAligned(pos) {
    const remainder = ((pos % tileSize) + tileSize) % tileSize;
    return remainder < 0.5 || remainder > tileSize - 0.5;
}

function isPlayerAligned() {
    return isAligned(player.x) && isAligned(player.y);
}

function applyDirection(direction) {
    player.updateDirection(direction);

    if (direction === 'O') {
        idleAnimationFrames[0] = directionIdleAnimationFrame[player.lastDirection];
        animationFrames = directionAnimations['O'];
    }
    else {
        animationFrames = directionAnimations[direction];
    }
    runAnimationIndex = 0;
}

function followPlayers() {
    // only scroll while moving, so you can still scroll by hand when standing still
    if (player.velocityY === 0) return;

    const rect = board.getBoundingClientRect();
    const scale = rect.height / boardHeight;    //actual on-screen scale

    const playerTop = rect.top + player.y * scale;
    const playerBottom = playerTop + player.height * scale;

    const margin = Math.min(2 * tileSize * scale, window.innerHeight / 2);

    if (player.velocityY > 0 && playerBottom > window.innerHeight - margin) {
        window.scrollBy({ top: playerBottom - (window.innerHeight - margin), behavior: 'instant' });
    } else if (player.velocityY < 0 && playerTop < margin) {
        window.scrollBy({top: playerTop - margin, behavior: 'instant'});
    }
}

function setMenu(open) {
    menuContainer.classList.toggle('open', open);
    menuOpened = open;

    if (open) {
        bringToFront(menuContainer);
    } else {
        menuContainer.style.removeProperty('--z-index');
    }
}

function openMenuClick() {
    setMenu(!menuOpened);
}

function openMenuKey(e) {
    if (e.code === "Escape") {
        setMenu(!menuOpened);
    }
}

document.addEventListener('focusin', (e) => {
    if (isTypingTarget(e.target)) {
        keysPressed.clear();
        queuedDirection = 'O';
    }
})

class Block {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
}

class Door {
    constructor(x, y, width, height, url) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.url = url;
    }
}

class Menu {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
    }
}

class Character {
    constructor(image, x, y, width, height, direction) {
        this.image = image;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.startX = x;
        this.startY = y;

        this.direction = 'O';
        this.lastDirection = direction;
        this.velocityX = 0;
        this.velocityY = 0;
    }

    updateDirection(direction) {
        if (direction !== 'O') {
            this.lastDirection = direction;
        }
        this.direction = direction;
        this.updateVelocity();
    }

    updateVelocity() {
        if (this.direction === 'S') {
            this.velocityX = 0;
            this.velocityY = tileSize/8;
        }
        else if (this.direction === 'N') {
            this.velocityX = 0;
            this.velocityY = -tileSize/8;
        }
        else if (this.direction === 'E') {
            this.velocityX = tileSize/8;
            this.velocityY = 0;
        }
        else if (this.direction === 'W') {
            this.velocityX = -tileSize/8;
            this.velocityY = 0;
        }
        else if (this.direction === 'O') {
            this.velocityX = 0;
            this.velocityY = 0;
        }
    }
}