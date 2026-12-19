//listas de casillas

let counter = 0;

export function createEntry(value = "") {
    
    counter += 1;
    
    return { id: `entry-${Date.now()}-${counter}`, value };

}

export const createEntries = (values = []) => (values.length > 0 ? values.map((v) => createEntry(v)) : [createEntry()]);

export const addEntry = (list, max = 5) => (list.length >= max ? list : [...list, createEntry()]);

export const updateEntry = (list, id, value) => list.map((e) => (e.id === id ? { ...e, value } : e));

//siempre queda al menos una casilla

export function removeEntry(list, id) {

    const next = list.filter((e) => e.id !== id);

    return next.length > 0 ? next : [createEntry()];

}

//solo los valores cn texto

export const filledValues = (list) => list.map((e) => e.value.trim()).filter(Boolean);