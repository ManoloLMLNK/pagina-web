//para reutilizar la logica de la web sin cambiarla este archivo crea un localStorage en memoria q
//se carga al abrir la app y guarda en AsyncStorage cada vez q algo cambia basicamente es para que actualice
//automaticamente cualquier cambio

import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "compraya_";

const memory = new Map();

const listeners = new Set();

export function subscribeStorage(fn) {

    listeners.add(fn);

    return () => listeners.delete(fn);

}

const notify = () => listeners.forEach((fn) => fn());

const shim = {

    getItem: (key) => (memory.has(key) ? memory.get(key) : null),

    setItem: (key, value) => {

        memory.set(key, String(value));

        AsyncStorage.setItem(key, String(value)).catch(() => {});

        notify();

    },

    removeItem: (key) => {

        memory.delete(key);

        AsyncStorage.removeItem(key).catch(() => {});

        notify();

    },

    key: (index) => [...memory.keys()][index] ?? null,

    get length() {

        return memory.size;

    },

};

globalThis.localStorage = shim;

//carga lo guardado en el celular a la memoria se llama una sola vez al abrir la app

export async function initStorage() {
    
    try {
    
        const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
    
        const pairs = await AsyncStorage.multiGet(keys);
    
        pairs.forEach(([key, value]) => {
    
            if (value !== null) memory.set(key, value);
    
        });
    
    } catch {
    
        //si falla la app parte vacia pero funciona
    
    }

}