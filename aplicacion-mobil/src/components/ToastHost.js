import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { subscribeToast } from "../lib/toast";
import { colors, fonts, radius } from "../theme/theme";

const SHOW_MS = 2600;

const COLORS = { ok: colors.success, error: colors.error, info: colors.primary };

const ICONS = { ok: "checkmark-circle", error: "alert-circle", info: "information-circle" };

//cartelito q aparece abajo unos segundos

export default function ToastHost() {
    
    const insets = useSafeAreaInsets();
    
    const [toast, setToast] = useState(null);
    
    const opacity = useRef(new Animated.Value(0)).current;
    
    const timer = useRef(null);

    const hide = () => {
    
        Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setToast(null));
    
    };

    useEffect(() => {
    
        const off = subscribeToast((t) => {
    
            clearTimeout(timer.current);
    
            setToast(t);
    
            opacity.setValue(0);
    
            Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    
            timer.current = setTimeout(hide, SHOW_MS);
    
        });
    
        return () => { off(); clearTimeout(timer.current); };
    
    }, []);
    
    if (!toast) return null;

    return (
    
        <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 72 }]}>
        
            <Animated.View style={{ opacity }}>
        
                <Pressable onPress={hide} style={[styles.toast, { backgroundColor: COLORS[toast.type] ?? COLORS.ok }]} accessibilityRole="alert">
        
                    <Ionicons name={ICONS[toast.type] ?? ICONS.ok} size={20} color="#fff" />
        
                    <Text style={styles.text}>{toast.message}</Text>
        
                </Pressable>
        
            </Animated.View>
        
        </View>
    
    );
}

const styles = StyleSheet.create({
    
    wrap: { position: "absolute", left: 16, right: 16, alignItems: "center" },
    
    toast: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.md, maxWidth: "100%", elevation: 6, shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
    
    text: { fontFamily: fonts.semibold, fontSize: 14, color: "#fff", flexShrink: 1 },

});