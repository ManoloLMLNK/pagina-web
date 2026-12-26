import { IBMPlexSerif_500Medium } from "@expo-google-fonts/ibm-plex-serif";
import { Inter_400Regular, Inter_600SemiBold, useFonts } from "@expo-google-fonts/inter";
import { Stack, useRootNavigationState, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LoadingState from "../components/LoadingState";
import ToastHost from "../components/ToastHost";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import "../lib/localStorageShim"; //siempre primero
import { initStorage } from "../lib/localStorageShim";
import { homePathFor } from "../utils/homePath";

//si ya hay sesion no tiene sentido ver el login ni el registro manda a la persona a su inicio

function AuthGate() {
    
    const { currentUser, ready } = useAuth();
    
    const segments = useSegments();
    
    const router = useRouter();
    
    const navReady = !!useRootNavigationState()?.key;
    
    //al abrir la app el administrador y el vendedor entran directo a su panel
    
    const firstOpen = useRef(true);

    useEffect(() => {
        
        if (!ready || !navReady) return;
        
        const inAuthScreen = segments[0] === "login" || segments[0] === "registro";
        
        //las cuentas antiguas sin fecha de nacimiento deben completarla antes de seguir
        
        if (currentUser && !currentUser.birthDate) {
        
            if (segments[0] !== "configuracion") router.replace("/configuracion?faltaFecha=1");
        
            return;
        
        }
        
        if (firstOpen.current) {
        
            firstOpen.current = false;
        
            const atStart = segments[0] === "(tabs)" && (!segments[1] || segments[1] === "index");
        
            if (currentUser && atStart && homePathFor(currentUser) !== "/(tabs)") {
        
                router.replace(homePathFor(currentUser));
        
                return;
        
            }
        
        }
        
        if (currentUser && inAuthScreen) router.replace(homePathFor(currentUser));

    }, [ready, navReady, currentUser, segments, router]);

    //mientras se revisa la sesion guardada no se muestra nada

    if (!ready) return <LoadingState message="Abriendo CompraYa..." />;
    
    return <Stack screenOptions={{ headerShown: false }} />;

}

export default function RootLayout() {

    const [storageReady, setStorageReady] = useState(false);

    const [fontsLoaded, fontError] = useFonts({ Inter_400Regular, Inter_600SemiBold, IBMPlexSerif_500Medium });

    useEffect(() => {

        initStorage().then(() => setStorageReady(true));

    }, []);

    //si las fuentes fallan la app abre igual con la fuente del sistema

    if (!storageReady || !(fontsLoaded || fontError)) return <LoadingState message="Abriendo CompraYa..." />;

    return (
    
        <SafeAreaProvider>
        
            <AuthProvider>
        
                <StatusBar style="dark" />
        
                <CartProvider>
        
                    <AuthGate />

                    <ToastHost />

                </CartProvider>

            </AuthProvider>

        </SafeAreaProvider>

    );

}