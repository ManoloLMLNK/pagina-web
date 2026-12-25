import { Modal, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";
import Button from "./Button";

//ventana para confirmar una accion el eliminar pinta el boton de rojo 

export default function ConfirmDialog({ visible, title, message, confirmLabel = "Aceptar", cancelLabel = "Cancelar", danger = false, onConfirm, onCancel }) {

    return (
        
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
        
            <View style={styles.overlay}>
        
                <View style={styles.box}>
        
                    <Text style={styles.title}>{title}</Text>
        
                    {message ? <Text style={styles.message}>{message}</Text> : null}
        
                    <View style={styles.actions}>
        
                        {onCancel ? <Button title={cancelLabel} variant="outline" onPress={onCancel} style={styles.btn} /> : null}
        
                        <Button title={confirmLabel} variant={danger ? "danger" : "primary"} onPress={onConfirm} style={styles.btn} />
        
                    </View>
        
                </View>
        
            </View>
        
        </Modal>
    
    );

}

const styles = StyleSheet.create({

    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 24 },

    box: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 20 },

    title: { fontFamily: fonts.serif, fontSize: 18, color: colors.primary, marginBottom: 8 },

    message: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginBottom: 16 },

    actions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, flexWrap: "wrap" },

    btn: { flexGrow: 1 },

});