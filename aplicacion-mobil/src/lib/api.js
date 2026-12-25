//la unica parye por donde las pantallas piden datos

import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export async function callApi(fn, ...args) {

    try {

        const data = await fn(...args);

        return { ok: true, data };

    } catch (e) {

        return { ok: false, error: e?.message ?? "No se pudo cargar la información." };

    }

}

//carga datos al abrir la pantalla

export function useApi(fn) {
    
    const [state, setState] = useState({ data: null, loading: true, error: "" });

    const load = useCallback(async () => {
    
        setState((s) => ({ ...s, loading: s.data === null, error: "" }));
    
        const result = await callApi(fn);
    
        setState(result.ok ? { data: result.data, loading: false, error: "" } : { data: null, loading: false, error: result.error });
    
    }, []);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    return { ...state, reload: load };

}