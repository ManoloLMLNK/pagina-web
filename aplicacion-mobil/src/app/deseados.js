import { Ionicons } from "@expo/vector-icons";
import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { getItemById } from "../data/catalog";
import { stackHeader } from "../lib/headerOptions";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts, radius } from "../theme/theme";
import { formatCLP } from "../utils/currency";
import { getWishlist, removeFromWishlist } from "../utils/wishlist";

//lista de deseados de la cuenta

export default function Deseados() {

    const { currentUser } = useAuth();

    const router = useRouter();

    useFocusRefresh();

    const [, setVersion] = useState(0);

    if (!currentUser) {

        return (

            <>
            
                <Stack.Screen options={stackHeader} />
            
                <View style={styles.center}>
            
                    <Text style={styles.empty}>Inicia sesión para ver tu lista de deseados.</Text>
            
                    <Button title="Iniciar sesión" onPress={() => router.push("/login")} />
            
                </View>
            
            </>
        
        );
    
    }

    const items = getWishlist(currentUser.rut).map((id) => getItemById(id)).filter(Boolean);

    const remove = (id) => {
    
        removeFromWishlist(currentUser.rut, id);
    
        setVersion((v) => v + 1);
    
    };

    return (
    
        <>
        
            <Stack.Screen options={stackHeader} />
        
            <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
                <Text style={styles.title}>Mis deseados ({items.length})</Text>
        
                {items.length === 0 ? <Text style={styles.empty}>Aún no tienes productos en tu lista de deseados.</Text> : null}

                {items.map((item) => (
        
                    <View key={item.id} style={styles.row}>
                    
                        <Pressable style={{ flex: 1 }} onPress={() => router.push(`/item/${item.id}`)} accessibilityRole="button">
                    
                            <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                    
                            <Text style={styles.price}>{formatCLP(item.price)}</Text>
                    
                        </Pressable>
                    
                        <Pressable onPress={() => remove(item.id)} hitSlop={10} accessibilityLabel={`Quitar ${item.name} de deseados`}>
                    
                            <Ionicons name="heart" size={26} color={colors.error} />
                    
                        </Pressable>
                    
                    </View>
                
                ))}
            
            </ScrollView>
        
        </>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 16, paddingBottom: 40 },

    center: { flex: 1, padding: 24, justifyContent: "center", gap: 12, backgroundColor: colors.background },

    title: { fontFamily: fonts.serif, fontSize: 22, color: colors.primary, marginBottom: 10 },

    empty: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, textAlign: "center", marginBottom: 8 },

    row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, marginBottom: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },

    name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

    price: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginTop: 2 },

});