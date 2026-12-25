import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

//campo de texto cn etiqueta y mensaje de error recibe las mismas props q TextInput

export default function TextField({ label, error, style, right, ...inputProps }) {

    return (
        
        <View style={[styles.box, style]}>
        
            {label ? <Text style={styles.label}>{label}</Text> : null}
        
            <View style={[styles.field, error ? { borderColor: colors.error } : null]}>
        
                <TextInput
        
                    placeholderTextColor={colors.muted}
                    accessibilityLabel={label}
                    style={styles.input}
                    
                    {...inputProps}
                
                />
                
                {right}
            
            </View>
            
            {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { marginBottom: 12 },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, marginBottom: 4 },

    field: {

        flexDirection: "row", alignItems: "center", minHeight: 44, borderWidth: 1, borderColor: colors.border,

        borderRadius: radius.sm, backgroundColor: colors.surface,

    },

    input: { flex: 1, minHeight: 44, paddingHorizontal: 14, fontFamily: fonts.regular, fontSize: 15, color: colors.text },

    error: { fontFamily: fonts.regular, fontSize: 12, color: colors.error, marginTop: 4 },

});