import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";

const GOLD = "#f5a623";

//estrellas de solo lectura o para elegir cuando se pasa onChange

export default function StarRating({ value = 0, onChange, size = 18, showValue = false }) {
    
    const stars = [1, 2, 3, 4, 5].map((n) => {
    
        let name = "star-outline";
    
        if (value >= n - 0.25) name = "star";
    
        else if (value >= n - 0.75) name = "star-half";

        const icon = <Ionicons name={name} size={size} color={GOLD} />;
    
        if (!onChange) return <View key={n}>{icon}</View>;
    
        return (
    
            <Pressable key={n} onPress={() => onChange(n)} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${n} estrella${n > 1 ? "s" : ""}`}>
            
                {icon}
            
            </Pressable>
        
        );
    
    });

    return (
    
        <View style={styles.row}>
        
            {stars}
        
            {showValue ? <Text style={styles.value}>{value ? value.toFixed(1) : "—"}</Text> : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    row: { flexDirection: "row", alignItems: "center", gap: 2 },

    value: { marginLeft: 6, fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

});