let content = document.getElementById("content");
let menu = document.getElementById("menu");
let windows = document.getElementById("windows");
let menu_content = document.getElementById("menu_content");
let window_class = document.querySelectorAll('.window')
let window_header = document.querySelectorAll('.window_header');
let window_buttons = document.querySelectorAll('.window_buttons');
let window_title =  document.querySelectorAll('.window_title');

let z = 100

canvas = document.getElementById("board");

const resizeObserver2 = new ResizeObserver(entries => {
    for (let entry of entries) {
        content.style.width = `${entry.contentRect.width}px`;
        content.style.height = `${entry.contentRect.height}px`;
        menu.style.width = `${entry.contentRect.width}px`;
        menu.style.height = `${entry.contentRect.height}px`;
        windows.style.width = `${entry.contentRect.width}px`;
        windows.style.height = `${entry.contentRect.height}px`;
        menu_content.style.fontSize = `${entry.contentRect.width/90}px`;
        menu_content.style.width = `${(entry.contentRect.width/20)*7}px`;
        menu_content.style.height = `${(entry.contentRect.width/20)*8}px`;
        window_class.forEach(el => el.style.setProperty('--border-size', `${entry.contentRect.width/160}px`));
        window_header.forEach(el => el.style.setProperty('--height', `${entry.contentRect.width/80}px`));
        window_buttons.forEach(el => el.style.setProperty('--width', `${entry.contentRect.width/40}px`));
        window_title.forEach(el => el.style.fontSize = `${entry.contentRect.width/55}px`);
        window_title.forEach(el => el.style.setProperty('--spacing', `${entry.contentRect.width/320}px`));
    }
})

resizeObserver2.observe(canvas);

function bringToFront(win) {
    z += 10
    const target = win.closest('.menu') || win;
    target.style.setProperty('--z-index', z);
}

function openWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.classList.add('open');
    bringToFront(win);
}

function closeWindow(id) {
    document.getElementById(id).classList.remove('open');
}

function toggleWindow(id) {
    const win = document.getElementById(id);
    if (!win) return;
    win.classList.contains('open') ? closeWindow(id) : openWindow(id);
}

function initWindow(window_ele) {
    const header = window_ele.querySelector('.window_header');

    window_ele.addEventListener('mousedown', () => bringToFront(window_ele));

    header.addEventListener('mousedown', (event) => {
        if (event.target.closest('.window_button')) return;

        window_ele.classList.add('dragging');

        const parent = window_ele.offsetParent;
        const pw = parent.clientWidth;
        const ph = parent.clientHeight;
        const startLeft = window_ele.offsetLeft;
        const startTop = window_ele.offsetTop;

        let startX = event.clientX
        let startY = event.clientY

        const drag = (event) => {
            event.preventDefault();

            window_ele.style.left = ((startLeft + event.clientX - startX) / pw * 100) + '%';
            window_ele.style.top  = ((startTop  + event.clientY - startY) / ph * 100) + '%';
        };

        const mouseup = () => {
            window_ele.classList.remove('dragging');

            document.removeEventListener('mousemove', drag);
            document.removeEventListener('mouseup', mouseup);
        };

        document.addEventListener('mousemove', drag)
        document.addEventListener('mouseup', mouseup);
    });
}

document.querySelectorAll('.window').forEach(initWindow);

document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) {
        e.preventDefault();
        openWindow(opener.dataset.open);
        return;
    }
    const closer = e.target.closest('[data-close]');
    if (closer) {
        e.preventDefault();
        closeWindow(opener.dataset.close);
    }
});