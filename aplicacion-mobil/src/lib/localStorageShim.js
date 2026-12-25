//la web guardaba todo en localStorage, en el celular el almacenamiento es asincronica
//pa reutilizar la logica de la web sin cambiarla este archivo crea un "localStorage" en memoria q
//se carga al abrir la app y guarda en AsyncStorage cada vez q algo cambia
//sebe importarse ANTES q cualquier archivo de data/ utils/ o context

import AsyncStorage from "@react-native-async-storage/async-storage";

const PREFIX = "compraya_";

const memory = new Map();

const shim = {
    
    getItem: (key) => (memory.has(key) ? memory.get(key) : null),
    
    setItem: (key, value) => {
    
        memory.set(key, String(value));
    
        AsyncStorage.setItem(key, String(value)).catch(() => {});
    
    },
    
    removeItem: (key) => {
    
        memory.delete(key);
    
        AsyncStorage.removeItem(key).catch(() => {});
    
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
    
        //si falla, la app parte vacia pero funciona yeahhhhhhh
    
    }

}