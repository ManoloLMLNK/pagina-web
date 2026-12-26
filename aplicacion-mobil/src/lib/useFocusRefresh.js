import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { subscribeStorage } from "./localStorageShim";

//vuelve a dibujar la pantalla cada vez q se entra a ella y tambien apenas cambia algo guardado

export function useFocusRefresh() {

    const [, setVersion] = useState(0);

    const refresh = useCallback(() => setVersion((v) => v + 1), []);

    useFocusEffect(refresh);

    useEffect(() => subscribeStorage(refresh), [refresh]);

    return refresh;

}