import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

export default function Button({ title, onPress, variant = "primary", disabled = false, loading = false, style }) {
    
    const off = disabled || loading;
    
    const outline = variant === "outline";
    
    const bg = variant === "danger" ? colors.error : outline ? colors.surface : colors.primary;
    
    const fg = outline ? colors.primary : "#fff";

    return (
        
        <Pressable
        
            accessibilityRole="button"
            accessibilityState={{ disabled: off }}
            onPress={onPress}
            disabled={off}
            style={({ pressed }) => [
            
                styles.base,
            
                { backgroundColor: bg, borderColor: variant === "danger" ? colors.error : colors.primary, opacity: off ? 0.5 : pressed ? 0.85 : 1 },
            
                style,
            
            ]}
        
        >
        
            {loading ? <ActivityIndicator color={fg} /> : <Text style={[styles.text, { color: fg }]}>{title}</Text>}
        
        </Pressable>
    
    );

}

const styles = StyleSheet.create({

    base: { minHeight: 44, paddingHorizontal: 20, borderRadius: radius.pill, borderWidth: 1, alignItems: "center", justifyContent: "center" },

    text: { fontFamily: fonts.semibold, fontSize: 15 },

});