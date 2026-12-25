import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import { getCardBrand, isValidCardNumber } from "../utils/card";
import Button from "./Button";
import TextField from "./TextField";

const formatCardNumber = (value) => value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

function formatExpiry(value) {

    const digits = value.replace(/\D/g, "").slice(0, 4);
    
    return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

const BRAND_LABELS = { visa: "VISA", mastercard: "MASTERCARD" };

//pago simulado cn tarjeta solo se guardan los ultimos 4 digitos

export default function CardPaymentForm({ onBack, onSubmit, loading }) {
    
    const [cardNumber, setCardNumber] = useState("");
    
    const [expiry, setExpiry] = useState("");
    
    const [cvv, setCvv] = useState("");
    
    const [errors, setErrors] = useState({});

    const brand = getCardBrand(cardNumber);

    const submit = () => {
    
        const next = {};
    
        if (!isValidCardNumber(cardNumber)) next.cardNumber = "Número de tarjeta inválido";
    
        if (!/^\d{2}\/\d{2}$/.test(expiry)) next.expiry = "Formato Mes/Año";
    
        if (!/^\d{3,4}$/.test(cvv)) next.cvv = "CVV inválido";
    
        setErrors(next);
    
        if (Object.keys(next).length > 0) return;

        onSubmit({ last4: cardNumber.replace(/\D/g, "").slice(-4), brand: brand ? BRAND_LABELS[brand] : "" });
    
        setCardNumber("");
    
        setExpiry("");
    
        setCvv("");
    
    };

    return (
    
        <View>
        
            <View style={styles.head}>
        
                <Pressable onPress={onBack} hitSlop={10} accessibilityLabel="Volver">
        
                    <Ionicons name="arrow-back" size={24} color={colors.primary} />
        
                </Pressable>
        
                <Text style={styles.title}>Tarjeta{brand ? ` · ${BRAND_LABELS[brand]}` : ""}</Text>
        
            </View>

            <TextField
        
                label="Número de la tarjeta"
                value={cardNumber}
                error={errors.cardNumber}
                placeholder="0000 0000 0000 0000"
                keyboardType="number-pad"
                autoComplete="off"
                onChangeText={(t) => setCardNumber(formatCardNumber(t))}
            
            />
            
            <View style={styles.row}>
            
                <TextField
            
                    style={{ flex: 1 }}
                    label="Caducidad"
                    value={expiry}
                    error={errors.expiry}
                    placeholder="MM/AA"
                    keyboardType="number-pad"
                    onChangeText={(t) => setExpiry(formatExpiry(t))}
                
                />
                
                <TextField
                
                    style={{ flex: 1 }}
                    label="CVV"
                    value={cvv}
                    error={errors.cvv}
                    placeholder="3-4 dígitos"
                    keyboardType="number-pad"
                    secureTextEntry
                    onChangeText={(t) => setCvv(t.replace(/\D/g, "").slice(0, 4))}
                
                />
            
            </View>

            <Text style={styles.note}>
            
                Por seguridad, solo guardamos los últimos 4 dígitos de tu tarjeta para el comprobante. El número completo, la fecha y el CVV nunca se guardan.
            
            </Text>

            <Button title="Realizar pedido" onPress={submit} loading={loading} />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    head: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    row: { flexDirection: "row", gap: 12 },

    note: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginBottom: 16 },

});