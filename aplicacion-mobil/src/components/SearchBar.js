import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

//buscador busca al apretar la lupa o enter filtra mientras escribes

export default function SearchBar({ placeholder = "Buscar servicio o producto", initialValue = "", onSubmit, onChangeText }) {
    
    const [text, setText] = useState(initialValue);

    const change = (t) => {
    
        setText(t);
    
        onChangeText?.(t);
    
    };
    
    const submit = () => onSubmit?.(text.trim());

    return (
    
        <View style={styles.bar}>
        
            <TextInput
        
                style={styles.input}
                value={text}
                onChangeText={change}
                placeholder={placeholder}
                placeholderTextColor={colors.muted}
                returnKeyType="search"
                onSubmitEditing={submit}
                accessibilityLabel={placeholder}
            
            />
            
            <Pressable onPress={submit} accessibilityRole="button" accessibilityLabel="Buscar" style={styles.btn}>
            
                <Ionicons name="search" size={20} color={colors.primary} />
            
            </Pressable>
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    bar: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: colors.soft },

    input: {

        flex: 1, height: 42, paddingHorizontal: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,

        borderRadius: radius.pill, fontFamily: fonts.regular, fontSize: 15, color: colors.text,

    },

    btn: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },

});