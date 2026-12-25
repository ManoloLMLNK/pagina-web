import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";
import Button from "./Button";

const METHODS = [
    
    { id: "tarjeta", label: "Tarjeta de Crédito/Débito", icon: "card-outline" },
    { id: "transferencia", label: "Transferencia Bancaria", icon: "business-outline" },

];

export default function PaymentMethodSelector({ value, onChange, onContinue }) {

    return (

        <View>
        
            <Text style={styles.title}>Método de pago</Text>

            {METHODS.map((m) => {
        
                const on = value === m.id;
                
                return (
                
                    <Pressable
                
                        key={m.id}
                        onPress={() => onChange(m.id)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: on }}
                        style={[styles.option, on && styles.optionOn]}
                    
                    >
                    
                        <Ionicons name={m.icon} size={22} color={colors.primary} />
                    
                        <Text style={styles.label}>{m.label}</Text>
                    
                        <Ionicons name={on ? "radio-button-on" : "radio-button-off"} size={22} color={on ? colors.primary : colors.muted} />
                    
                    </Pressable>
                
                );
            
            })}

            <Text style={styles.note}>Entrega: 3 a 5 días hábiles</Text>
            
            <Button title="Continuar" onPress={onContinue} disabled={!value} />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 12 },

    option: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },

    optionOn: { borderColor: colors.primary, borderWidth: 2 },

    label: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text },

    note: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginVertical: 12 },

});