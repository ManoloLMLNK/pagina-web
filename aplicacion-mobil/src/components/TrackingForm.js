import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import { saveTracking } from "../utils/shipping";
import Button from "./Button";
import TextField from "./TextField";

//empresa de transporte y numero de seguimiento de un pedido

export default function TrackingForm({ order, onSaved }) {

    const [company, setCompany] = useState(order.transportista ?? "");

    const [number, setNumber] = useState(order.seguimiento ?? "");

    const [notice, setNotice] = useState("");

    const save = () => {

        const ok = saveTracking(order.buyerRut, order.id, company.trim(), number.trim());

        setNotice(ok ? "Guardado" : "No se pudo guardar");

        if (ok) onSaved?.();

    };

    return (

        <View style={{ marginTop: 6 }}>
        
            <TextField label="Empresa de transporte" value={company} onChangeText={(t) => { setCompany(t); setNotice(""); }} />
        
            <TextField label="N° de seguimiento" value={number} onChangeText={(t) => { setNumber(t); setNotice(""); }} />
        
            <Button title="Guardar seguimiento" variant="outline" onPress={save} disabled={!company.trim() || !number.trim()} />
        
            {notice ? <Text style={styles.notice}>{notice}</Text> : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    notice: { fontFamily: fonts.regular, fontSize: 13, color: colors.success, marginTop: 6 },

});