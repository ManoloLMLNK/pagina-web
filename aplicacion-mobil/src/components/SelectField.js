import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

export default function SelectField({ label, value, options, onChange, placeholder = "Seleccionar", error, disabled = false }) {

    const [open, setOpen] = useState(false);

    const selected = options.find((o) => o.value === value);

    return (

        <View style={styles.box}>
        
            {label ? <Text style={styles.label}>{label}</Text> : null}
        
            <Pressable
        
                onPress={() => setOpen(true)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={label}
                style={[styles.field, error ? { borderColor: colors.error } : null, disabled ? { opacity: 0.5 } : null]}
            
            >
            
                <Text style={[styles.value, !selected && { color: colors.muted }]} numberOfLines={1}>
            
                    {selected ? selected.label : placeholder}
            
                </Text>
            
                <Ionicons name="chevron-down" size={18} color={colors.muted} />
            
            </Pressable>
            
            {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}

            <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
            
                <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
            
                    <Pressable style={styles.sheet} onPress={() => {}}>
            
                        <Text style={styles.title}>{label ?? placeholder}</Text>
            
                        <FlatList
            
                            data={options}
                            keyExtractor={(o) => String(o.value)}
                            renderItem={({ item }) => (
                            
                                <Pressable
                            
                                    onPress={() => { onChange(item.value); setOpen(false); }}
                                    style={styles.option}
                                
                                >
                                
                                    <Text style={[styles.optionText, item.value === value && { color: colors.primary, fontFamily: fonts.semibold }]}>
                                
                                        {item.label}
                                
                                    </Text>
                                
                                    {item.value === value ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
                                
                                </Pressable>
                            
                            )} //en mi pantalla estas corcheas parecen la bandera de ucrania xD
                        
                        />
                    
                    </Pressable>
                
                </Pressable>
            
            </Modal>
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { marginBottom: 12 },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, marginBottom: 4 },

    field: {

        minHeight: 44, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between",

        borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.surface,

    },

    value: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text },

    error: { fontFamily: fonts.regular, fontSize: 12, color: colors.error, marginTop: 4 },

    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" },

    sheet: { maxHeight: "70%", backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 16 },

    title: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary, marginBottom: 8 },

    option: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderBottomWidth: 1, borderBottomColor: colors.border },

    optionText: { fontFamily: fonts.regular, fontSize: 15, color: colors.text },

});