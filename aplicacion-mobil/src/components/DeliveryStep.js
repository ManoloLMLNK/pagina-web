import { useRouter } from "expo-router";
import { StyleSheet, Switch, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import { formatCLP } from "../utils/currency";
import { addressLabel } from "../utils/shipping";
import Button from "./Button";
import SelectField from "./SelectField";

//primer paso del pago cn o sin despacho y a q direccion

export default function DeliveryStep({ addresses, wantsShipping, onWantsShipping, addressId, onAddress, cost, total, onContinue }) {
    
    const router = useRouter();
    
    const missing = wantsShipping && !addressId;

    return (
    
        <View>
        
            <Text style={styles.title}>Entrega</Text>

            <View style={styles.switchRow}>
        
                <Text style={styles.text}>Retiro en persona (sin costo)</Text>
        
                <Switch
        
                    value={!wantsShipping}
                    onValueChange={(v) => onWantsShipping(!v)}
                    trackColor={{ true: colors.primary }}
                    accessibilityLabel="Retiro en persona"
                
                />
            
            </View>

            {wantsShipping && addresses.length > 0 ? (
            
                <SelectField
                
                    label="Dirección de despacho"
                    value={addressId}
                    options={addresses.map((a) => ({ value: a.id, label: addressLabel(a) }))}
                    onChange={onAddress}
                
                />
            
            ) : null}

            {wantsShipping && addresses.length === 0 ? (
            
                <Text style={styles.error}>
                
                    No tienes una dirección con región y comuna. Agrégala en tu perfil (pestaña Cuenta).
                
                </Text>
            
            ) : null}

            <Text style={styles.text}>Envío: {missing ? "—" : formatCLP(cost)}</Text>
            
            <Text style={[styles.text, styles.bold, { marginBottom: 16 }]}>Total: {formatCLP(total)}</Text>

            <Button title="Continuar" onPress={onContinue} disabled={missing} />
            
            {missing && addresses.length === 0 ? (
            
                <Button title="Ir a Cuenta" variant="outline" onPress={() => router.replace("/(tabs)/cuenta")} style={{ marginTop: 8 }} />
            
            ) : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 10 },

    switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },

    text: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginBottom: 4 },

    bold: { fontFamily: fonts.semibold },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginVertical: 8 },

});