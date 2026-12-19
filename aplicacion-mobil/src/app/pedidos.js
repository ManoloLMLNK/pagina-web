import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import OrderCard from "../components/OrderCard";
import { useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts, radius } from "../theme/theme";
import { TRANSACTION_STATES, getOrders, transactionStatus } from "../utils/orders";
import { generateHistoryPDF } from "../utils/pdf";

//historial de compras del comprador cn filtro por estado y PDF

export default function Pedidos() {
    
    const { currentUser } = useAuth();
    
    const router = useRouter();
    
    const refresh = useFocusRefresh();
    
    const [filter, setFilter] = useState("Todas");
    
    const [pdfLoading, setPdfLoading] = useState(false);
    
    const [pdfError, setPdfError] = useState("");

    if (!currentUser) {
    
        return (
    
            <>
            
                <Stack.Screen options={stackHeader} />
            
                <View style={styles.center}>
            
                    <Text style={styles.empty}>Inicia sesión para ver tus compras.</Text>
            
                    <Button title="Iniciar sesión" onPress={() => router.push("/login")} />
            
                </View>
            
            </>
        
        );
    
    }

    const orders = getOrders(currentUser.rut);
    
    const shown = orders.filter((o) => filter === "Todas" || transactionStatus(o) === filter);

    const downloadPdf = async () => {
    
        setPdfLoading(true);
    
        setPdfError("");
    
        const result = await generateHistoryPDF(orders, "Historial de compras", () => currentUser.fullName);
    
        setPdfLoading(false);
    
        if (!result.ok) setPdfError(result.error);
    
    };

    return (
    
        <>
        
            <Stack.Screen options={stackHeader} />
        
            <ScrollView
        
                style={{ backgroundColor: colors.background }}
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
            
            >
            
                <Text style={styles.title}>Mis compras ({orders.length})</Text>

                {orders.length === 0 ? <Text style={styles.empty}>Aún no has realizado compras.</Text> : null}

                {orders.length > 0 ? (
            
                    <>
                    
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
                    
                            {["Todas", ...TRANSACTION_STATES].map((s) => (
                    
                                <Pressable key={s} onPress={() => setFilter(s)} style={[styles.chip, filter === s && styles.chipOn]}>
                                
                                    <Text style={[styles.chipText, filter === s && { color: "#fff" }]}>{s}</Text>
                                
                                </Pressable>
                            
                            ))}
                        
                        </ScrollView>
                        
                        <Button title="Descargar historial (PDF)" variant="outline" onPress={downloadPdf} loading={pdfLoading} style={{ marginBottom: 12 }} />
                        
                        {pdfError ? <Text style={styles.error}>{pdfError}</Text> : null}
                    
                    </>
                
                ) : null}

                {orders.length > 0 && shown.length === 0 ? <Text style={styles.empty}>No hay compras con ese estado.</Text> : null}

                {shown.map((order) => (
                
                    <OrderCard key={order.id} order={order} buyerRut={currentUser.rut} isBuyer onChange={refresh} />
                
                ))}
            
            </ScrollView>
        
        </>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 16, paddingBottom: 40 },

    center: { flex: 1, padding: 24, justifyContent: "center", gap: 12, backgroundColor: colors.background },

    title: { fontFamily: fonts.serif, fontSize: 22, color: colors.primary, marginBottom: 10 },

    empty: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, marginBottom: 8, textAlign: "center" },

    chips: { gap: 8, marginBottom: 12 },

    chip: { paddingVertical: 7, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.border },

    chipOn: { backgroundColor: colors.primary },

    chipText: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginBottom: 8 },

});