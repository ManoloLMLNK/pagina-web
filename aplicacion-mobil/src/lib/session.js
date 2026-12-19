//guarda la sesion en el almacenamiento seguro del celular
//solo se guarda el RUT de la cuenta nunca la contraseña

import * as SecureStore from "expo-secure-store";

const KEY = "compraya_session_rut";

export async function saveSession(rut) {

    try {

        await SecureStore.setItemAsync(KEY, String(rut));

    } catch {

        //si el almacenamiento seguro falla la app sigue funcionando solo no recordara la sesion

    }

}

export async function loadSession() {

    try {

        return (await SecureStore.getItemAsync(KEY)) || null;

    } catch {

        return null;

    }

}

export async function clearSession() {

    try {

        await SecureStore.deleteItemAsync(KEY);

    } catch {

        //nada de nada pam pam paaaaaaaaaaaaaam

    }

}