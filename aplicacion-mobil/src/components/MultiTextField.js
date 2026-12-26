import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import TextField from "./TextField";
import PhoneFieldPrefix from "./PhoneFieldPrefix";
import { addEntry, removeEntry, updateEntry } from "../utils/entries";
import { PHONE_DIGITS, phoneDigits, toPhone } from "../utils/phone";
import { colors, fonts } from "../theme/theme";

//lista de casillas de texto con boton para agregar y quitar

export default function MultiTextField({ label, entries, onChange, errors = {}, max = Infinity, addLabel = "Agregar otro", sanitize, ...inputProps }) {

    //cn teclado de telefono cada casilla es un telefono chileno

    const isPhone = inputProps.keyboardType === "phone-pad";

    //los telefonos guardados en otro formato se dejan en el formato correcto
    
    useEffect(() => {
    
        if (!isPhone) return;
    
        const fixed = entries.map((e) => (e.value && e.value !== toPhone(phoneDigits(e.value)) ? { ...e, value: toPhone(phoneDigits(e.value)) } : e));
    
        if (fixed.some((e, i) => e !== entries[i])) onChange(fixed);
    
    }, [entries.length]);

    const phoneProps = isPhone ? { left: <PhoneFieldPrefix />, keyboardType: "number-pad", placeholder: "12345678", maxLength: PHONE_DIGITS } : {};

    return (
        
        <View style={styles.box}>
        
            {label ? <Text style={styles.label}>{label}</Text> : null}
        
            {entries.map((entry, index) => (
        
                <View key={entry.id} style={styles.row}>
                
                    <TextField
                
                        style={styles.input}
                        value={isPhone ? phoneDigits(entry.value) : entry.value}
                        error={errors[entry.id]}
                        onChangeText={(text) => onChange(updateEntry(entries, entry.id, isPhone ? toPhone(text.replace(/\D/g, "").slice(0, PHONE_DIGITS)) : sanitize ? sanitize(text) : text))}
                        {...inputProps}
                        {...phoneProps}
                    
                    />
                    
                    {entries.length > 1 ? (
                    
                        <Pressable
                        
                            onPress={() => onChange(removeEntry(entries, entry.id))}
                            accessibilityLabel={`Quitar ${label ?? "casilla"} ${index + 1}`}
                            hitSlop={8}
                            style={styles.remove}
                        
                        >
                        
                            <Ionicons name="close-circle" size={24} color={colors.error} />
                        
                        </Pressable>
                    
                    ) : null}
                
                </View>
            
            ))}
            
            {entries.length < max ? (
            
                <Pressable onPress={() => onChange(addEntry(entries, max))} style={styles.add} accessibilityRole="button">
                
                    <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
                
                    <Text style={styles.addText}>{addLabel}</Text>
                
                </Pressable>
            
            ) : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { marginBottom: 8 },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, marginBottom: 4 },

    row: { flexDirection: "row", alignItems: "flex-start", gap: 8 },

    input: { flex: 1, marginBottom: 8 },

    remove: { height: 44, justifyContent: "center" },

    add: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6 },

    addText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

});