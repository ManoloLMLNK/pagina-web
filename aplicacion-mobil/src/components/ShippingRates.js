import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { REGIONES } from "../data/chile";
import { colors, fonts, radius } from "../theme/theme";
import { saveRates, shippingCost } from "../utils/shipping";
import Button from "./Button";
import TextField from "./TextField";

//el vendedor define cuanto cobra por enviar a cada region

export default function ShippingRates({ sellerRut }) {

    const [open, setOpen] = useState(false);

    const [rates, setRates] = useState(() => Object.fromEntries(REGIONES.map((r) => [r.id, String(shippingCost(sellerRut, r.id))])));

    const [notice, setNotice] = useState("");

    return (

        <View style={styles.box}>
        
            <Pressable onPress={() => setOpen((v) => !v)} style={styles.head} accessibilityRole="button">
        
                <Text style={styles.title}>Mis tarifas de envío por región</Text>
        
                <Ionicons name={open ? "chevron-up" : "chevron-down"} size={20} color={colors.primary} />
        
            </Pressable>

            {open ? (
        
                <View style={{ marginTop: 10 }}>
                
                    {REGIONES.map((r) => (
                
                        <TextField
                        
                            key={r.id}
                            label={`${r.nombre} ($)`}
                            keyboardType="numeric"
                            value={rates[r.id]}
                            onChangeText={(t) => { setRates({ ...rates, [r.id]: t.replace(/\D/g, "").slice(0, 7) }); setNotice(""); }}
                        
                        />
                    
                    ))}
                    
                    <Button title="Guardar tarifas" onPress={() => setNotice(saveRates(sellerRut, rates) ? "Tarifas guardadas." : "No se pudo guardar.")} />
                    
                    {notice ? <Text style={styles.notice}>{notice}</Text> : null}
                
                </View>
            
            ) : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: 12 },

    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },

    title: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

    notice: { fontFamily: fonts.regular, fontSize: 13, color: colors.success, marginTop: 8 },

});