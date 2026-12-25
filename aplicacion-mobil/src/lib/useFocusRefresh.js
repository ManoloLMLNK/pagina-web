import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

//vuelve a dibujar la pantalla cada vez q se entra a ella devuelve una funcion para refrescar

export function useFocusRefresh() {

    const [, setVersion] = useState(0);

    const refresh = useCallback(() => setVersion((v) => v + 1), []);

    useFocusEffect(refresh);

    return refresh;

}