//avisos cortos en pantalla

const listeners = new Set();

let nextId = 1;

//ok verde, error rojo, info morado

export function showToast(message, type = "ok") {

    const toast = { id: nextId++, message: String(message), type };

    listeners.forEach((fn) => fn(toast));

}

export function subscribeToast(fn) {

    listeners.add(fn);

    return () => listeners.delete(fn);

}