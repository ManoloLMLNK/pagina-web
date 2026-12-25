import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import { addEntry, removeEntry, updateEntry } from "../utils/entries";
import TextField from "./TextField";

//lista de casillas de texto cn boton para agregar y quitar

export default function MultiTextField({ label, entries, onChange, errors = {}, max = Infinity, addLabel = "Agregar otro", sanitize, ...inputProps }) {

    return (

        <View style={styles.box}>
        
            {label ? <Text style={styles.label}>{label}</Text> : null}
        
            {entries.map((entry, index) => (
        
                <View key={entry.id} style={styles.row}>
                
                    <TextField
                
                        style={styles.input}
                        value={entry.value}
                        error={errors[entry.id]}
                        onChangeText={(text) => onChange(updateEntry(entries, entry.id, sanitize ? sanitize(text) : text))}
                        {...inputProps}
                    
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