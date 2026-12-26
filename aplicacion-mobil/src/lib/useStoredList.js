import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { subscribeStorage } from "./localStorageShim";

//lista guardada en el celular cn funciones para agregar editar y eliminar

export function useStoredList(key) {
    
    const read = () => {
    
        try {
    
            const parsed = JSON.parse(localStorage.getItem(key) ?? "[]");
    
            return Array.isArray(parsed) ? parsed : [];
    
        } catch {
    
            return [];
    
        }
    
    };
    
    const [items, setItems] = useState(read);

    //al volver a la pantalla se lee de nuevo
    
    useFocusEffect(useCallback(() => { setItems(read()); }, [key]));

    //si otra pantalla cambia esta lista se lee de nuevo
    
    useEffect(() => subscribeStorage(() => setItems(read())), [key]);

    const save = (next) => {
        
        try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
        
        setItems(next);
    
    };

    const addItem = (data) => {
    
        const item = { ...data, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
    
        save([...read(), item]);
    
        return item;
    
    };

    const updateItem = (id, changes) => save(read().map((x) => (String(x.id) === String(id) ? { ...x, ...changes } : x)));

    const removeItem = (id) => save(read().filter((x) => String(x.id) !== String(id)));

    return { items, addItem, updateItem, removeItem };

}