import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import CatalogView from "../../components/CatalogView";
import { colors, fonts, radius } from "../../theme/theme";

//explorar elige productos o servicios y baja por las categorias

export default function Explorar() {
    
    const [tipo, setTipo] = useState("productos");
    
    return (
    
        <View style={{ flex: 1, backgroundColor: colors.background }}>
        
            <View style={styles.tabs}>
        
                {["productos", "servicios"].map((key) => (
        
                    <Pressable key={key} onPress={() => setTipo(key)} style={[styles.tab, tipo === key && styles.tabOn]}>
                    
                        <Text style={[styles.tabText, tipo === key && { color: "#fff" }]}>{key === "productos" ? "Productos" : "Servicios"}</Text>
                    
                    </Pressable>
                
                ))}
            
            </View>
            
            <CatalogView key={tipo} tipo={tipo} showBreadcrumb={false} />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    tabs: { flexDirection: "row", gap: 8, padding: 12, paddingBottom: 4 },

    tab: { paddingVertical: 8, paddingHorizontal: 18, borderRadius: radius.pill, backgroundColor: colors.border },

    tabOn: { backgroundColor: colors.primary },

    tabText: { fontFamily: fonts.regular, color: colors.text },

});