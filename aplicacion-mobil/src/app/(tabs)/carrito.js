import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import QuantitySelector from "../../components/QuantitySelector";
import { useAuth } from "../../context/AuthContext";
import { lineKey, useCart } from "../../context/CartContext";
import { colors, fonts, radius } from "../../theme/theme";
import { formatCLP } from "../../utils/currency";
import { generateCartPDF } from "../../utils/pdf";

//el carrito completo cantidades IVA total PDF (sin sentido) e ir a pagar

export default function Carrito() {
    
    const router = useRouter();
    
    const { users } = useAuth();
    
    const { items, removeItem, updateQuantity, getMaxQuantity, subtotal, iva, envio, total, clearCart } = useCart();
    
    const [notice, setNotice] = useState("");
    
    const [pdfLoading, setPdfLoading] = useState(false);
    
    const [confirmClear, setConfirmClear] = useState(false);

    const sellerName = items.length > 0 ? users.find((u) => u.rut === items[0].sellerRut)?.fullName : "";

    const change = (item, quantity) => {
        
        const result = updateQuantity(lineKey(item), quantity);
        
        setNotice(result.message ?? "");
    
    };

    const downloadPdf = async () => {
    
        setPdfLoading(true);
    
        const result = await generateCartPDF({ items, subtotal, iva, envio, total });
    
        setPdfLoading(false);
    
        setNotice(result.ok ? "" : result.error);
    
    };

    if (items.length === 0) {
    
        return (
    
            <View style={styles.empty}>
            
                <Ionicons name="cart-outline" size={64} color={colors.muted} />
            
                <Text style={styles.emptyText}>Tu carrito está vacío.</Text>
            
                <Button title="Seguir comprando" onPress={() => router.navigate("/(tabs)")} />
            
            </View>
        
        );
    
    }

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
            <Text style={styles.title}>Mi carrito</Text>
        
            <Text style={styles.seller}>
        
                {sellerName ? `Vendedor: ${sellerName}. ` : ""}Cada compra es a un solo vendedor.
        
            </Text>

            {items.map((item) => {
        
                const key = lineKey(item);
                
                return (
                
                    <View key={key} style={styles.line}>
                    
                        <View style={{ flex: 1 }}>
                    
                            <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                    
                            <Text style={styles.price}>{formatCLP(item.price)} c/u</Text>
                    
                            <View style={styles.qtyRow}>
                    
                                <QuantitySelector
                    
                                    value={item.quantity}
                                    max={getMaxQuantity(item)}
                                    min={1}
                                    onChange={(q) => change(item, q)}
                                
                                />
                                
                                <Text style={styles.subtotal}>{formatCLP(item.price * item.quantity)}</Text>
                            
                            </View>
                        
                        </View>
                        
                        <Pressable onPress={() => removeItem(key)} hitSlop={10} accessibilityLabel={`Eliminar ${item.name}`} style={styles.trash}>
                        
                            <Ionicons name="trash-outline" size={22} color={colors.error} />
                        
                        </Pressable>
                    
                    </View>
                
                );
            
            })}

            {notice ? <Text style={styles.notice} accessibilityRole="alert">{notice}</Text> : null}

            <View style={styles.totals}>
            
                <Row label="Subtotal" value={formatCLP(subtotal)} />
            
                <Row label="IVA (19%)" value={formatCLP(iva)} />
            
                <Row label="Envío" value="Se calcula al pagar" />
            
                <Row label="Total" value={formatCLP(total)} bold />
            
            </View>

            <Button title="Ir a pagar" onPress={() => router.push("/checkout")} />
            
            <Button title="Descargar PDF" variant="outline" onPress={downloadPdf} loading={pdfLoading} style={styles.btn} />
            
            <Button title="Seguir comprando" variant="outline" onPress={() => router.navigate("/(tabs)")} style={styles.btn} />
            
            <Pressable onPress={() => setConfirmClear(true)} style={styles.clear} hitSlop={8}>
            
                <Text style={styles.clearText}>Vaciar carrito</Text>
            
            </Pressable>

            <ConfirmDialog
            
                visible={confirmClear}
                title="Vaciar carrito"
                message="¿Quieres quitar todos los productos del carrito?"
                confirmLabel="Vaciar"
                danger
                onCancel={() => setConfirmClear(false)}
                onConfirm={() => { setConfirmClear(false); clearCart(); }}
            
            />
        
        </ScrollView>
    
    );

}

function Row({ label, value, bold }) {

    return (

        <View style={styles.row}>
        
            <Text style={[styles.rowText, bold && styles.bold]}>{label}</Text>
        
            <Text style={[styles.rowText, bold && styles.bold]}>{value}</Text>
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 16, paddingBottom: 40 },

    empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12, backgroundColor: colors.background },

    emptyText: { fontFamily: fonts.regular, fontSize: 16, color: colors.muted },

    title: { fontFamily: fonts.serif, fontSize: 22, color: colors.primary },

    seller: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginBottom: 12 },

    line: { flexDirection: "row", gap: 10, padding: 12, marginBottom: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },

    name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

    price: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginVertical: 2 },

    qtyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },

    subtotal: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },

    trash: { alignSelf: "flex-start", padding: 4 },

    notice: { fontFamily: fonts.regular, fontSize: 13, color: colors.warning, marginBottom: 8, textAlign: "center" },

    totals: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginVertical: 12 },

    row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },

    rowText: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },

    bold: { fontFamily: fonts.semibold, fontSize: 16 },

    btn: { marginTop: 8 },

    clear: { alignItems: "center", marginTop: 16 },

    clearText: { fontFamily: fonts.regular, fontSize: 13, color: colors.error },

});