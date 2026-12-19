import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

export default function QuantitySelector({ value, onChange, min = 1, max = 99 }) {
    
    const minus = value <= min;
    
    const plus = value >= max;
    
    return (
    
        <View style={styles.box}>
        
            <Pressable onPress={() => onChange(Math.max(min, value - 1))} disabled={minus} accessibilityLabel="Restar" hitSlop={6} style={[styles.btn, minus && styles.off]}>
        
                <Ionicons name="remove" size={20} color={colors.primary} />
        
            </Pressable>
        
            <Text style={styles.value}>{value}</Text>
        
            <Pressable onPress={() => onChange(Math.min(max, value + 1))} disabled={plus} accessibilityLabel="Sumar" hitSlop={6} style={[styles.btn, plus && styles.off]}>
        
                <Ionicons name="add" size={20} color={colors.primary} />
        
            </Pressable>
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm },

    btn: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },

    off: { opacity: 0.35 },

    value: { minWidth: 32, textAlign: "center", fontFamily: fonts.semibold, fontSize: 15, color: colors.text },

});