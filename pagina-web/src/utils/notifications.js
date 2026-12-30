//notificaciones internas quedan guardadas por persona
//se guardan en este navegador igual q lo demas

const KEY = "compraya_notificaciones";

const MAX = 200;

function read() {

    try {

        const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");

        return Array.isArray(parsed) ? parsed : [];

    } catch {

        return [];

    }

}

function save(list) {

    try {

        localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX)));

        return true;

    } catch {

        return false;

    }

}

//le deja un aviso a la persona cn ese ruy

export function notify(rut, text, link = "") {

    if (!rut || !text) return false;

    const item = { id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`, rut, text, link, createdAt: new Date().toISOString(), read: false };

    return save([...read(), item]);

}

//las mas nuevas primero

export const getNotifications = (rut) => read().filter((n) => n.rut === rut).reverse();

export const unreadCount = (rut) => read().filter((n) => n.rut === rut && !n.read).length;

export function markAllRead(rut) {

    const list = read();

    if (!list.some((n) => n.rut === rut && !n.read)) return;

    save(list.map((n) => (n.rut === rut ? { ...n, read: true } : n)));

}

export function clearNotifications(rut) {

    save(read().filter((n) => n.rut !== rut));

}