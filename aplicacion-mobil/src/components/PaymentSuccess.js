import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";
import { formatCLP } from "../utils/currency";
import { orderDateText } from "../utils/dates";
import { paymentSummary } from "../utils/payment";
import { generateOrderPDF } from "../utils/pdf";
import Button from "./Button";

export default function PaymentSuccess({ order, onViewOrders, onBackHome }) {

    const [pdfLoading, setPdfLoading] = useState(false);
    
    const [pdfError, setPdfError] = useState("");

    const downloadPdf = async () => {
    
        setPdfLoading(true);
    
        setPdfError("");
    
        const result = await generateOrderPDF(order);
    
        setPdfLoading(false);
    
        if (!result.ok) setPdfError(result.error);
    
    };

    return (
    
        <View style={{ alignItems: "center" }}>
        
            <Ionicons name="checkmark-circle-outline" size={72} color={colors.primary} />
        
            <Text style={styles.title}>¡Tu pedido fue registrado!</Text>

            <View style={styles.box}>
        
                <Text style={styles.boxTitle}>Detalle de la compra</Text>
        
                <Text style={styles.text}>N° de pedido: #{order.id}</Text>
        
                <Text style={styles.text}>Fecha: {orderDateText(order)}</Text>
        
                {order.sellerName ? <Text style={styles.text}>Vendedor: {order.sellerName}</Text> : null}
        
                <Text style={styles.text}>Medio de pago: {paymentSummary(order)}</Text>
        
                <Text style={styles.text}>Estado: Recibido</Text>
        
                <Text style={styles.text}>Entrega: 3-5 días hábiles</Text>
        
                <Text style={styles.text}>Total pagado: {formatCLP(order.total)}</Text>
        
            </View>

            {pdfError ? <Text style={styles.error}>{pdfError}</Text> : null}

            <Button title="Descargar comprobante (PDF)" variant="outline" onPress={downloadPdf} loading={pdfLoading} style={styles.btn} />
        
            <Button title="Ver mis pedidos" onPress={onViewOrders} style={styles.btn} />
        
            <Button title="Volver al inicio" variant="outline" onPress={onBackHome} style={styles.btn} />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    title: { fontFamily: fonts.semibold, fontSize: 19, color: colors.primary, marginVertical: 10, textAlign: "center" },

    box: { alignSelf: "stretch", backgroundColor: colors.soft, borderRadius: radius.md, padding: 14, marginBottom: 16 },

    boxTitle: { fontFamily: fonts.semibold, fontSize: 14, marginBottom: 6, color: colors.text },

    text: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginBottom: 2 },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginBottom: 8, textAlign: "center" },

    btn: { alignSelf: "stretch", marginTop: 8 },

});