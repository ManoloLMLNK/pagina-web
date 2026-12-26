import { Stack, useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts, radius } from "../theme/theme";
import { formatDateTime } from "../utils/dates";
import { clearNotifications, getNotifications, markAllRead } from "../utils/notifications";

//lista de avisos de la persona al salir de la pantalla quedan marcados cm leidos

export default function Notificaciones() {
    
    //lee lo guardado al dibujar asi q no puede quedar en cache

    "use no memo";
    
    const { currentUser } = useAuth();
    
    const router = useRouter();
    
    useFocusRefresh();
    
    const rut = currentUser?.rut;

    useFocusEffect(useCallback(() => () => { if (rut) markAllRead(rut); }, [rut]));

    if (!currentUser) {
    
        return (
    
            <View style={styles.center}>
            
                <Stack.Screen options={stackHeader} />
            
                <Text style={styles.muted}>Inicia sesión para ver tus notificaciones.</Text>
            
            </View>
        
        );
    
    }

    const list = getNotifications(rut);

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>Notificaciones</Text>
        
            {list.length === 0 ? <Text style={styles.muted}>No tienes notificaciones.</Text> : null}
        
            {list.map((n) => (
        
                <Pressable key={n.id} onPress={() => n.link && router.push(n.link)} style={[styles.card, !n.read && styles.unread]}>
                
                    {!n.read ? <View style={styles.dot} /> : null}
                
                    <View style={{ flex: 1 }}>
                
                        <Text style={styles.text}>{n.text}</Text>
                
                        <Text style={styles.muted}>{formatDateTime(n.createdAt)}</Text>
                
                    </View>
                
                </Pressable>
            
            ))}
            
            {list.length > 0 ? <Button title="Borrar todas" variant="outline" onPress={() => clearNotifications(rut)} style={{ marginTop: 8 }} /> : null}
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({

    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: colors.background },

    content: { padding: 12, paddingBottom: 40, gap: 8 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 4 },

    muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },

    text: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginBottom: 2 },

    card: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12 },

    unread: { borderColor: colors.primary, backgroundColor: colors.soft },

    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },

});