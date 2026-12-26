import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts } from "../theme/theme";
import { unreadCount } from "../utils/notifications";

//campana del encabezado cn la cantidad de avisos sin leer

export default function NotificationsBell() {
    
    //lee lo guardado al dibujar asi q no puede quedar en cache

    "use no memo";

    const { currentUser } = useAuth();
    
    const router = useRouter();
    
    useFocusRefresh();
    
    if (!currentUser) return null;
    
    const count = unreadCount(currentUser.rut);

    return (
    
        <Pressable onPress={() => router.push("/notificaciones")} style={styles.btn} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Notificaciones, ${count} sin leer`}>
        
            <Ionicons name="notifications-outline" size={24} color={colors.primary} />
        
            {count > 0 ? (
        
                <View style={styles.badge}><Text style={styles.badgeText}>{count > 9 ? "9+" : count}</Text></View>
            
            ) : null}
        
        </Pressable>
    
    );

}

const styles = StyleSheet.create({

    btn: { marginRight: 14, padding: 2 },

    badge: { position: "absolute", top: -2, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.error, alignItems: "center", justifyContent: "center", paddingHorizontal: 3 },

    badgeText: { color: "#fff", fontSize: 10, fontFamily: fonts.semibold },

});