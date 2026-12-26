import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import OrderActions from "../components/OrderActions";
import OrderStatusTracker from "../components/OrderStatusTracker";
import SearchBar from "../components/SearchBar";
import SelectField from "../components/SelectField";
import ShippingRates from "../components/ShippingRates";
import TrackingForm from "../components/TrackingForm";
import { useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { showToast } from "../lib/toast";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts, radius } from "../theme/theme";
import { formatCLP } from "../utils/currency";
import { orderDateText } from "../utils/dates";
import { CANCELLED, ORDER_STATES, getAllOrders, orderSellerRut, refundedAmount, transactionStatus, updateOrderStatus } from "../utils/orders";
import { paymentSummary } from "../utils/payment";
import { generateHistoryPDF } from "../utils/pdf";
import { matchesSearch } from "../utils/search";

//historial de ventas el vendedor ve las suyas y cambia el estado del pedido

export default function Ventas() {
    
    const { currentUser, users } = useAuth();
    
    const router = useRouter();
    
    const refresh = useFocusRefresh();
    
    const [search, setSearch] = useState("");
    
    const [stateFilter, setStateFilter] = useState("todos");
    
    const [notice, setNotice] = useState("");

    if (!currentUser) return null;

    const isAdmin = currentUser.roles?.includes("administrador") || currentUser.role === "administrador";
    
    const buyerName = (order) => users.find((u) => u.rut === order.buyerRut)?.fullName ?? order.buyerRut;

    const sales = getAllOrders()
    
        .filter((order) => isAdmin || orderSellerRut(order) === currentUser.rut)
        
        .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));

    const rows = sales
        
        .filter((order) => stateFilter === "todos" || order.estado === stateFilter)
    
        .filter((order) => matchesSearch([String(order.id), buyerName(order)], search));

    const totalSold = sales.reduce((sum, order) => sum + (order.total ?? 0) - refundedAmount(order), 0);

    const changeStatus = (order, estado) => {
    
        const result = updateOrderStatus(order.buyerRut, order.id, estado);
    
        setNotice(result.ok ? "" : result.error);
    
        showToast(result.ok ? `Estado actualizado a "${estado}". Se avisó al comprador.` : result.error, result.ok ? "ok" : "error");
    
        refresh();
    
    };

    const downloadPdf = async () => {
    
        try {
    
            await generateHistoryPDF(sales, "Historial de ventas", buyerName);
    
        } catch {
    
            Alert.alert("No se pudo crear el PDF", "Intenta de nuevo.");
    
        }
    
    };

    const stateOptions = [{ value: "todos", label: "Todos los estados" }, ...[...ORDER_STATES, CANCELLED].map((s) => ({ value: s, label: s }))];

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>{isAdmin ? "Historial de ventas" : "Mis ventas"}</Text>
        
            <Text style={styles.text}>
        
                <Text style={styles.bold}>{sales.length}</Text> {sales.length === 1 ? "pedido" : "pedidos"} · Total vendido: <Text style={styles.bold}>{formatCLP(totalSold)}</Text> (con IVA, sin reembolsos)
        
            </Text>

            <Button title="Descargar historial (PDF)" variant="outline" onPress={downloadPdf} disabled={sales.length === 0} style={{ marginVertical: 8 }} />

            <SearchBar onChangeText={setSearch} placeholder="Buscar por N° de pedido o comprador" />
        
            <View style={{ height: 8 }} />
        
            <SelectField label="Estado" value={stateFilter} options={stateOptions} onChange={setStateFilter} />

            <ShippingRates sellerRut={currentUser.rut} />

            {notice ? <Text style={styles.error} accessibilityRole="alert">{notice}</Text> : null}

            {rows.length === 0 ? <Text style={styles.muted}>{sales.length === 0 ? "Todavía no tienes ventas." : "No se encontraron ventas con ese filtro."}</Text> : null}

            {rows.map((order) => {
        
                const isMine = orderSellerRut(order) === currentUser.rut;
                
                const currentIndex = ORDER_STATES.indexOf(order.estado);
                
                //un pedido no puede volver a un estado anterior
                
                const options = ORDER_STATES.filter((_, i) => i >= currentIndex).map((s) => ({ value: s, label: s }));

                return (
                
                    <View key={`${order.buyerRut}-${order.id}`} style={styles.card}>
                    
                        <Text style={styles.cardTitle}>Pedido #{order.id}</Text>
                    
                        <Text style={styles.muted}>{orderDateText(order)}</Text>
                    
                        <Text style={styles.text}><Text style={styles.bold}>Comprador: </Text>{buyerName(order)}</Text>
                    
                        {isMine && order.buyerRut !== currentUser.rut ? (
                    
                            <Pressable onPress={() => router.push(`/mensajes?con=${order.buyerRut}&tipoTema=pedido&temaId=${encodeURIComponent(order.id)}&tema=${encodeURIComponent(`#${order.id} - ${(order.items ?? []).map((i) => i.name).join(", ")}`)}`)}>
                            
                                <Text style={styles.link}>Escribir al comprador</Text>
                            
                            </Pressable>
                        
                        ) : null}
                        
                        <Text style={styles.text}><Text style={styles.bold}>Productos: </Text>{(order.items ?? []).map((it) => `${it.name} x ${it.quantity}`).join(", ")}</Text>
                        
                        <Text style={styles.text}><Text style={styles.bold}>Total: </Text>{formatCLP(order.total ?? 0)}</Text>
                        
                        <Text style={styles.text}><Text style={styles.bold}>Medio de pago: </Text>{paymentSummary(order)}</Text>
                        
                        <Text style={styles.text}><Text style={styles.bold}>Despacho: </Text>{order.requiereDespacho ? order.direccionDespacho : "Sin despacho"}</Text>

                        {order.requiereDespacho && order.estado !== CANCELLED && isMine ? <TrackingForm order={order} onSaved={refresh} /> : null}

                        <Text style={[styles.text, styles.bold, { marginTop: 6 }]}>{transactionStatus(order)}</Text>
                        
                        {order.estado !== CANCELLED ? <OrderStatusTracker estado={order.estado} /> : <Text style={styles.text}>Cancelado</Text>}

                        {order.estado !== CANCELLED && isMine ? (
                        
                            <SelectField label="Cambiar estado" value={order.estado} options={options} onChange={(s) => changeStatus(order, s)} />
                        
                        ) : null}

                        <OrderActions order={order} buyerRut={order.buyerRut} isSeller={isAdmin || isMine} onChange={refresh} />
                    
                    </View>
                
                );
            
            })}

            <Button title="Volver al panel" variant="outline" onPress={() => router.replace("/panel")} style={{ marginTop: 8 }} />
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 12, paddingBottom: 40, gap: 6 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, marginBottom: 3 },

    bold: { fontFamily: fonts.semibold },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary, marginBottom: 4 },

    card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginTop: 6 },

    cardTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary },

});