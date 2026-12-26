import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { showToast } from "../lib/toast";
import { colors, fonts } from "../theme/theme";
import { formatCLP } from "../utils/currency";
import { formatDate } from "../utils/dates";
import { canCancel, canRequestReturn, cancelOrder, refundedAmount, requestReturn, resolveReturn } from "../utils/orders";
import Button from "./Button";
import TextField from "./TextField";


//cancelacion devolucion y reembolso de un pedido

export default function OrderActions({ order, buyerRut, isBuyer, isSeller, onChange }) {
    
    const [mode, setMode] = useState("");
    
    const [text, setText] = useState("");
    
    const [error, setError] = useState("");
    
    const { cancelacion, devolucion } = order;

    const open = (next) => {
    
        setMode(next);
    
        setText("");
    
        setError("");
    
    };

    const finish = (result) => {
    
        if (!result.ok) { setError(result.error); showToast(result.error, "error"); return; }
    
        showToast("Listo, el pedido se actualizó correctamente");
    
        open("");
    
        onChange();
    
    };

    const confirm = () => {
    
        if (mode === "cancel") finish(cancelOrder(buyerRut, order.id, text, isBuyer ? "comprador" : "vendedor"));
    
        if (mode === "return") finish(requestReturn(buyerRut, order.id, text));
    
    };

    return (
    
        <View style={{ marginVertical: 4 }}>
        
            {cancelacion ? <Text style={styles.text}>Cancelado el {formatDate(cancelacion.fecha)}. Motivo: {cancelacion.motivo}</Text> : null}

            {devolucion ? (
        
                <Text style={styles.text}>
                
                    Devolución <Text style={styles.bold}>{devolucion.estado}</Text>. Motivo: {devolucion.motivo}
                
                    {devolucion.respuesta ? `. Respuesta: ${devolucion.respuesta}` : ""}
                
                </Text>
            
            ) : null}

            {refundedAmount(order) > 0 ? <Text style={styles.text}><Text style={styles.bold}>Reembolsado: </Text>{formatCLP(refundedAmount(order))}</Text> : null}

            {!mode && (isBuyer || isSeller) && canCancel(order) ? (
            
                <Button title="Cancelar pedido" variant="outline" onPress={() => open("cancel")} style={styles.btn} />
            
            ) : null}

            {!mode && isBuyer && canRequestReturn(order) ? (
            
                <Button title="Solicitar devolución" variant="outline" onPress={() => open("return")} style={styles.btn} />
            
            ) : null}

            {mode ? (
            
                <View style={{ marginTop: 8 }}>
                
                    <TextField
                
                        label={mode === "cancel" ? "Motivo de la cancelación" : "Motivo de la devolución"}
                        value={text}
                        onChangeText={setText}
                        multiline
                        maxLength={200}
                        style={{ marginBottom: 8 }}
                    
                    />
                    
                    <View style={styles.row}>
                    
                        <Button title="Confirmar" onPress={confirm} style={{ flex: 1 }} />
                    
                        <Button title="Volver" variant="outline" onPress={() => open("")} style={{ flex: 1 }} />
                    
                    </View>
                
                </View>
            
            ) : null}

            {isSeller && devolucion?.estado === "Solicitada" ? (
            
                <View style={{ marginTop: 8 }}>
                
                    <TextField
                
                        label="Respuesta (obligatoria si rechazas)"
                        value={text}
                        onChangeText={setText}
                        multiline
                        maxLength={200}
                        style={{ marginBottom: 8 }}
                    
                    />
                    
                    <View style={styles.row}>
                    
                        <Button title="Aprobar y reembolsar" onPress={() => finish(resolveReturn(buyerRut, order.id, true, text))} style={{ flex: 1 }} />
                    
                        <Button title="Rechazar" variant="danger" onPress={() => finish(resolveReturn(buyerRut, order.id, false, text))} style={{ flex: 1 }} />
                    
                    </View>
                
                </View>
            
            ) : null}

            {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, marginBottom: 4 },

    bold: { fontFamily: fonts.semibold },

    btn: { marginTop: 6 },

    row: { flexDirection: "row", gap: 8 },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginTop: 6 },

});