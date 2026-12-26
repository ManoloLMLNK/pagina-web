import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import OrderStatusTracker from "./OrderStatusTracker";
import OrderActions from "./OrderActions";
import { CANCELLED, orderSellerRut, transactionStatus } from "../utils/orders";
import { paymentSummary } from "../utils/payment";
import { formatCLP } from "../utils/currency";
import { colors, fonts, radius } from "../theme/theme";
import { orderDateText } from "../utils/dates";

//un pedido del historial estado pago despacho seguimiento productos y acciones

export default function OrderCard({ order, buyerRut, isBuyer = true, onChange }) {
    
    const router = useRouter();
    
    const sellerRut = orderSellerRut(order);
    
    return (
    
        <View style={styles.card}>
        
            <Text style={styles.title}>Pedido #{order.id}</Text>
        
            <Text style={styles.muted}>{orderDateText(order)}</Text>

            {order.sellerName ? <Line label="Vendedor" value={order.sellerName} /> : null}
        
            <Line label="Medio de pago" value={paymentSummary(order)} />
        
            <Line label="Transacción" value={transactionStatus(order)} />

            {order.estado !== CANCELLED ? <OrderStatusTracker estado={order.estado} /> : null}

            <OrderActions order={order} buyerRut={buyerRut} isBuyer={isBuyer} onChange={onChange} />

            {order.requiereDespacho !== undefined ? (
        
                <Line label="Despacho" value={order.requiereDespacho ? order.direccionDespacho : "Sin despacho"} />
            
            ) : null}

            {order.seguimiento ? <Line label="Transporte" value={`${order.transportista} · N° de seguimiento ${order.seguimiento}`} /> : null}

            <View style={styles.items}>
            
                {order.items.map((it) => (
            
                    <Text key={`${it.id}-${it.variantId ?? ""}`} style={styles.text}>• {it.name} x {it.quantity}</Text>
                
                ))}
            
            </View>

            <Text style={styles.total}>Total: {formatCLP(order.total)}</Text>

            {sellerRut && sellerRut !== buyerRut ? (
            
                <Pressable onPress={() => router.push(`/mensajes?con=${sellerRut}&tipoTema=pedido&temaId=${encodeURIComponent(order.id)}&tema=${encodeURIComponent(`#${order.id} - ${(order.items ?? []).map((i) => i.name).join(", ")}`)}`)}>
                
                    <Text style={styles.link}>Escribir al vendedor</Text>
                
                </Pressable>
            
            ) : null}
        
        </View>
    
    );

}

function Line({ label, value }) {

    return (

        <Text style={styles.text}>
        
            <Text style={styles.bold}>{label}: </Text>{value}
        
        </Text>
    
    );

}

const styles = StyleSheet.create({

    card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, marginBottom: 12 },

    title: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary },

    muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginBottom: 6 },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, marginBottom: 3 },

    bold: { fontFamily: fonts.semibold },

    items: { marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.border },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary, marginTop: 8 },

    total: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text, marginTop: 8 },

});