import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { REGIONES, getComunas } from "../data/chile";
import { colors, fonts, radius } from "../theme/theme";
import { createAddress } from "../utils/addresses";
import SelectField from "./SelectField";
import TextField from "./TextField";

const MAX_ADDRESSES = 5;

const MAX_STREET = 100;

//lista de direcciones la primera es obligatoria

export default function AddressListField({ label = "Direcciones", addresses, onChange, errors = {} }) {

    const change = (id, patch) => onChange(addresses.map((a) => (a.id === id ? { ...a, ...patch } : a)));

    const remove = (id) => {

        const next = addresses.filter((a) => a.id !== id);

        onChange(next.length > 0 ? next : [createAddress()]);

    };

    const regionOptions = REGIONES.map((r) => ({ value: r.id, label: r.nombre }));

    return (
        
        <View style={styles.box}>
        
            <Text style={styles.label}>{label}</Text>
        
            {addresses.map((address, index) => {
        
                const e = errors[address.id] ?? {};
                
                const comunaOptions = address.regionId ? getComunas(address.regionId).map((c) => ({ value: c, label: c })) : [];
                
                return (
                
                    <View key={address.id} style={styles.card}>
                    
                        <View style={styles.cardHead}>
                    
                            <Text style={styles.cardTitle}>Dirección {index + 1}{index === 0 ? " (principal)" : ""}</Text>
                    
                            {addresses.length > 1 ? (
                    
                                <Pressable onPress={() => remove(address.id)} accessibilityLabel={`Quitar dirección ${index + 1}`} hitSlop={8}>
                                
                                    <Ionicons name="trash-outline" size={20} color={colors.error} />
                                
                                </Pressable>
                            
                            ) : null}
                        
                        </View>
                        
                        <TextField
                        
                            label="Calle y número"
                            value={address.calle}
                            maxLength={MAX_STREET}
                            error={e.calle}
                            placeholder="Ej: Av. Alemania 1234"
                            onChangeText={(text) => change(address.id, { calle: text })}
                        
                        />
                        
                        <SelectField
                        
                            label="Región"
                            value={address.regionId}
                            options={regionOptions}
                            error={e.regionId}
                            
                            //al cambiar de region la comuna anterior ya no sirve
                            
                            onChange={(regionId) => change(address.id, { regionId, comuna: "" })}
                        
                        />
                        
                        <SelectField
                        
                            label="Comuna"
                            value={address.comuna}
                            options={comunaOptions}
                            error={e.comuna}
                            disabled={!address.regionId}
                            placeholder={address.regionId ? "Seleccionar" : "Primero elige la región"}
                            onChange={(comuna) => change(address.id, { comuna })}
                        
                        />
                    
                    </View>
                
                );
            
            })}
            
            {addresses.length < MAX_ADDRESSES ? (
            
                <Pressable onPress={() => onChange([...addresses, createAddress()])} style={styles.add} accessibilityRole="button">
                
                    <Ionicons name="add-circle-outline" size={18} color={colors.primary} />
                
                    <Text style={styles.addText}>Agregar otra dirección</Text>
                
                </Pressable>
            
            ) : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { marginBottom: 8 },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, marginBottom: 6 },

    card: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.soft, padding: 12, marginBottom: 10 },

    cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },

    cardTitle: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    add: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 6 },

    addText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

});