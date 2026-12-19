import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";
import { formatCLP } from "../utils/currency";
import Button from "./Button";
import TextField from "./TextField";

//datos de ejemplo se cambian por los de la cuenta real de la plataforma

const BANK_DATA = [
    
    ["Banco", "Banco de ejemplo"],
    ["Tipo de cuenta", "Cuenta corriente"],
    ["N° de cuenta", "000000000"],
    ["Titular", "CompraYa"],
    ["RUT", "00.000.000-0"],
    ["Correo", "pagos@compraya.cl"],
]
;

const CODE_PATTERN = /^[A-Za-z0-9]{6,20}$/;

//pago por transferencia se muestran los datos de la cuenta y se pide el codigo de la operacion

export default function TransferPaymentForm({ total, onBack, onSubmit, loading }) {

    const [code, setCode] = useState("");

    const [error, setError] = useState("");

    const submit = () => {
        
        const clean = code.trim();
        
        if (!clean) return setError("Ingresa el código de la transferencia.");
        
        if (!CODE_PATTERN.test(clean)) return setError("El código debe tener de 6 a 20 letras o números.");
        
        onSubmit({ transferCode: clean.toUpperCase() });
    
    };

    return (
    
        <View>
        
            <View style={styles.head}>
        
                <Pressable onPress={onBack} hitSlop={10} accessibilityLabel="Volver">
        
                    <Ionicons name="arrow-back" size={24} color={colors.primary} />
        
                </Pressable>
        
                <Text style={styles.title}>Transferencia bancaria</Text>
        
            </View>

            <Text style={styles.text}>Transfiere {formatCLP(total)} a esta cuenta y escribe abajo el código de la operación:</Text>

            <View style={styles.bank}>
        
                {BANK_DATA.map(([label, value]) => (
        
                    <Text key={label} style={styles.text}>
                    
                        <Text style={styles.bold}>{label}: </Text>{value}
                    
                    </Text>
                
                ))}
            
            </View>

            <TextField
            
                label="Código de la transferencia"
                value={code}
                error={error}
                placeholder="Ej: 8472910563"
                autoCapitalize="characters"
                autoCorrect={false}
                onChangeText={(t) => { setCode(t.replace(/[^A-Za-z0-9]/g, "").slice(0, 20)); setError(""); }}
            
            />

            <Button title="Realizar pedido" onPress={submit} loading={loading} />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    head: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    text: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginBottom: 4 },

    bold: { fontFamily: fonts.semibold },

    bank: { backgroundColor: colors.soft, borderRadius: radius.md, padding: 12, marginVertical: 12 },

});