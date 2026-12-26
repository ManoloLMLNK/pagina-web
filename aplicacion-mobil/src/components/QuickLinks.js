import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, fonts, radius } from "../theme/theme";

//accesos rapidos del panel cuadraditos centrados de a dos por fila

export default function QuickLinks({ links }) {
    
    const router = useRouter();
    
    return (
    
        <View style={styles.grid}>
        
            {links.map(([icon, label, to]) => (
        
                <Pressable key={to} onPress={() => router.push(to)} style={styles.tile} accessibilityRole="button" accessibilityLabel={label}>
                
                    <Ionicons name={icon} size={30} color={colors.primary} />
                
                    <Text style={styles.label}>{label}</Text>
                
                </Pressable>
            
            ))}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 },

    tile: {

        width: "47%", aspectRatio: 1.35, alignItems: "center", justifyContent: "center", gap: 8, padding: 10,

        backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md,

    },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, textAlign: "center" },

});