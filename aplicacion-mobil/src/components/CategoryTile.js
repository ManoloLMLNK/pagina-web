import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

//una categoria cuadro cn su icono y el nombre

export default function CategoryTile({ label, icon, onPress, style }) {
    
    return (
    
        <Pressable onPress={onPress} style={[styles.tile, style]} accessibilityRole="button" accessibilityLabel={label}>
        
            <View style={styles.icon}>
        
                <Text style={styles.iconText}>{typeof icon === "string" && !icon.includes("/") ? icon : label.slice(0, 2).toUpperCase()}</Text>
        
            </View>
        
            <Text style={styles.label} numberOfLines={2}>{label}</Text>
        
        </Pressable>
    
    );

}

const styles = StyleSheet.create({

    tile: { width: "25%", alignItems: "center", paddingHorizontal: 4, marginBottom: 14 },

    icon: { width: 60, height: 60, borderRadius: radius.md, backgroundColor: colors.soft, alignItems: "center", justifyContent: "center" },

    iconText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

    label: { fontFamily: fonts.regular, fontSize: 12, textAlign: "center", marginTop: 4, color: colors.text },

});