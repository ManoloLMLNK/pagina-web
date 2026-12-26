import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import CategoryRow from "../../components/CategoryRow";
import CategoryShelves from "../../components/CategoryShelves";
import SearchBar from "../../components/SearchBar";
import { getCategories } from "../../data/catalog";
import { useFocusRefresh } from "../../lib/useFocusRefresh";
import { colors, fonts, radius } from "../../theme/theme";

//inicio buscador categorias en una fila y una fila de publicaciones por categoria principal

export default function Home() {

    "use no memo";
    
    const router = useRouter();
    
    const refresh = useFocusRefresh();
    
    const [tipo, setTipo] = useState("productos");

    return (
    
        <ScrollView
    
            style={{ backgroundColor: colors.background }}
            contentContainerStyle={{ paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
            refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
        
        >
        
            <SearchBar onSubmit={(text) => text && router.push({ pathname: "/buscar", params: { q: text } })} />

            <Text style={styles.title}>Categorías</Text>
        
            <View style={styles.tabs}>
        
                {["productos", "servicios"].map((key) => (
        
                    <Pressable key={key} onPress={() => setTipo(key)} style={[styles.tab, tipo === key && styles.tabOn]}>
                    
                        <Text style={[styles.tabText, tipo === key && { color: "#fff" }]}>{key === "productos" ? "Productos" : "Servicios"}</Text>
                    
                    </Pressable>
                
                ))}
            
            </View>
            
            <CategoryRow categories={getCategories(tipo)} onSelect={(cat) => router.push(`/catalogo/${tipo}/${cat.id}`)} />

            <CategoryShelves tipo={tipo} />

            <Text style={styles.footer}>Universidad de Los Lagos · CompraYa · 2026</Text>
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({

    title: { fontFamily: fonts.serif, fontSize: 19, color: colors.primary, marginHorizontal: 12, marginTop: 14, marginBottom: 6 },

    tabs: { flexDirection: "row", gap: 8, paddingHorizontal: 12, marginBottom: 10 },

    tab: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: radius.pill, backgroundColor: colors.border },

    tabOn: { backgroundColor: colors.primary },

    tabText: { fontFamily: fonts.regular, color: colors.text },

    header: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingRight: 12 },

    more: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    footer: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, textAlign: "center", marginTop: 24 },

});