import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import QuantitySelector from "../components/QuantitySelector";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { getAllItems } from "../data/catalog";
import { stackHeader } from "../lib/headerOptions";
import { showToast } from "../lib/toast";
import { colors, fonts, radius } from "../theme/theme";
import { formatCLP } from "../utils/currency";
import { dateLabel } from "../utils/names";
import { generateQuotePDF } from "../utils/quotePdf";
import { acceptQuote, answerQuote, getAllQuotes, getClientQuotes, getSellerQuotes, getStatus, getTotals, requestQuotes } from "../utils/quotes";

//cotizaciones el cliente pide precios el vendedor responde el cliente acepta y descarga el PDF

export default function Cotizaciones() {
    
    "use no memo";
    
    const { currentUser, users } = useAuth();
    
    const router = useRouter();
    
    const params = useLocalSearchParams();
    
    const [, setTick] = useState(0);
    
    const refresh = () => setTick((t) => t + 1);

    //seleccion id a cantidad
    
    const [selected, setSelected] = useState(() => (params.item ? { [String(params.item)]: 1 } : {}));
    
    const [message, setMessage] = useState("");
    
    const [notice, setNotice] = useState("");

    if (!currentUser) {
    
        return (
    
            <View style={styles.center}>
            
                <Stack.Screen options={stackHeader} />
            
                <Text style={styles.muted}>Inicia sesión para pedir cotizaciones.</Text>
            
                <Button title="Iniciar sesión" onPress={() => router.push("/login")} style={{ marginTop: 12 }} />
            
            </View>
        
        );
    
    }

    const nameOf = (rut) => users.find((u) => u.rut === rut)?.fullName ?? rut;
    
    const isSeller = (currentUser.roles ?? [currentUser.role]).includes("vendedor");
    
    //solo productos de otras personas
    
    const items = getAllItems().filter((it) => it.sellerRut && it.sellerRut !== currentUser.rut);
    
    const mine = getClientQuotes(currentUser.rut);
    
    const received = isSeller ? getSellerQuotes(currentUser.rut) : [];
    
    //el administrador ve todas las cotizaciones del sistema
    
    const isAdmin = (currentUser.roles ?? [currentUser.role]).includes("administrador");
    
    const everyone = isAdmin ? getAllQuotes().filter((q) => q.clientRut !== currentUser.rut && !(isSeller && q.sellerRut === currentUser.rut)) : [];

    const toggle = (id) => setSelected((prev) => {
        
        const next = { ...prev };
        
        if (next[id]) delete next[id]; else next[id] = 1;
        
        return next;
    
    });

    const submit = () => {
    
        const chosen = items.filter((it) => selected[it.id]).map((it) => ({ ...it, quantity: selected[it.id] }));
    
        if (chosen.length === 0) { setNotice("Elige al menos un producto."); return; }
    
        const count = requestQuotes(currentUser.rut, chosen, message.trim());
    
        setNotice(count > 0 ? `Se enviaron ${count} solicitud${count > 1 ? "es" : ""}.` : "No se pudo enviar la solicitud.");
    
        if (count > 0) { setSelected({}); setMessage(""); showToast("Cotización solicitada correctamente"); } else showToast("No se pudo enviar la solicitud", "error");
    
        refresh();
    
    };

    const accept = (q) => {
    
        Alert.alert("Aceptar cotización", "¿Quieres aceptar esta cotización?", [
    
            { text: "Cancelar", style: "cancel" },
    
            { text: "Aceptar", onPress: () => { const ok = acceptQuote(q.id, currentUser.rut); showToast(ok ? "Cotización aceptada correctamente" : "No se pudo aceptar la cotización", ok ? "ok" : "error"); refresh(); } },
    
        ]);
    
    };

    const pdf = async (q) => {
    
        const res = await generateQuotePDF(q, nameOf(q.clientRut), nameOf(q.sellerRut));
    
        if (!res.ok) Alert.alert("No se pudo crear el PDF", res.error);
    
        else showToast("PDF listo");
    
    };

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
            <Stack.Screen options={stackHeader} />

            <View style={styles.panel}>
        
                <Text style={styles.title}>Solicitar cotización</Text>
        
                {items.length === 0 ? <Text style={styles.muted}>No hay publicaciones de otros vendedores.</Text> : null}
        
                {items.map((it) => (
        
                    <View key={it.id} style={styles.pick}>
                    
                        <Pressable onPress={() => toggle(it.id)} style={styles.pickMain}>
                    
                            <View style={[styles.box, selected[it.id] && styles.boxOn]}>{selected[it.id] ? <Text style={styles.tick}>✓</Text> : null}</View>
                    
                            <View style={{ flex: 1 }}>
                    
                                <Text style={styles.itemName}>{it.name}</Text>
                    
                                <Text style={styles.muted}>{formatCLP(it.price)} · {nameOf(it.sellerRut)}</Text>
                    
                            </View>
                    
                        </Pressable>
                    
                        {selected[it.id] ? (
                    
                            <QuantitySelector value={selected[it.id]} onChange={(n) => setSelected((p) => ({ ...p, [it.id]: n }))} min={1} max={999} />
                        
                        ) : null}
                    
                    </View>
                
                ))}
                
                <TextField label="Mensaje (opcional)" value={message} onChangeText={(t) => setMessage(t.slice(0, 300))} multiline style={{ minHeight: 60, textAlignVertical: "top" }} />
                
                <Text style={styles.counter}>{message.length}/300</Text>
                
                {notice ? <Text style={styles.notice}>{notice}</Text> : null}
                
                <Button title="Solicitar cotización" onPress={submit} />
            
            </View>

            <Text style={styles.section}>Mis solicitudes</Text>
            
            {mine.length === 0 ? <Text style={styles.muted}>Aún no has pedido cotizaciones.</Text> : null}
            
            {mine.map((q) => (
            
                <QuoteCard key={q.id} quote={q} who={`Vendedor: ${nameOf(q.sellerRut)}`}>
                
                    {getStatus(q) === "Respondida" ? <Button title="Aceptar" onPress={() => accept(q)} /> : null}
                
                    {q.answeredAt ? <Button title="Descargar PDF" variant="outline" onPress={() => pdf(q)} style={{ marginTop: 6 }} /> : null}
                
                </QuoteCard>
            
            ))}

            {isAdmin ? (
            
                <>
                
                    <Text style={styles.section}>Todas las cotizaciones</Text>
                
                    {everyone.length === 0 ? <Text style={styles.muted}>No hay otras cotizaciones.</Text> : null}
                
                    {everyone.map((q) => (
                
                        <QuoteCard key={q.id} quote={q} who={`Cliente: ${nameOf(q.clientRut)} · Vendedor: ${nameOf(q.sellerRut)}`}>
                        
                            {q.answeredAt ? <Button title="Descargar PDF" variant="outline" onPress={() => pdf(q)} /> : null}
                        
                        </QuoteCard>
                    
                    ))}
                
                </>
            
            ) : null}

            {isSeller ? (
            
                <>
                
                    <Text style={styles.section}>Solicitudes recibidas</Text>
                
                    {received.length === 0 ? <Text style={styles.muted}>No tienes solicitudes.</Text> : null}
                
                    {received.map((q) => (
                
                        <ReceivedQuote key={q.id} quote={q} who={`Cliente: ${nameOf(q.clientRut)}`} sellerRut={currentUser.rut} onDone={refresh} onPdf={() => pdf(q)} />
                    
                    ))}
                
                </>
            
            ) : null}
        
        </ScrollView>
    
    );

}

function QuoteCard({ quote, who, children }) {

    const { subtotal, iva, total } = getTotals(quote.items);

    return (

        <View style={styles.panel}>
        
            <Text style={styles.itemName}>Cotización #{quote.id}</Text>
        
            <Text style={styles.muted}>{who} · {dateLabel(quote.createdAt)}</Text>
        
            <Text style={styles.status}>Estado: {getStatus(quote)}</Text>
        
            {quote.message ? <Text style={styles.text}>Mensaje: {quote.message}</Text> : null}
        
            {quote.items.map((it) => <Text key={it.id} style={styles.text}>• {it.name} x {it.quantity} — {formatCLP(it.price)}</Text>)}
        
            <Text style={styles.text}>Neto {formatCLP(subtotal)} · IVA {formatCLP(iva)}</Text>
        
            <Text style={styles.total}>Total {formatCLP(total)}</Text>
        
            {quote.answer ? <Text style={styles.text}>Respuesta: {quote.answer}</Text> : null}
        
            {children ? <View style={{ marginTop: 8 }}>{children}</View> : null}
        
        </View>
    
    );

}

function ReceivedQuote({ quote, who, sellerRut, onDone, onPdf }) {

    const [prices, setPrices] = useState(() => Object.fromEntries(quote.items.map((it) => [it.id, String(it.price)])));

    const [answer, setAnswer] = useState("");

    const [error, setError] = useState("");

    const canAnswer = getStatus(quote) === "Solicitada";

    const send = () => {

        const invalid = quote.items.some((it) => !(Number(prices[it.id]) > 0));

        if (invalid) { setError("Ingresa un precio mayor a 0 para cada producto."); return; }

        setError("");

        const ok = answerQuote(quote.id, sellerRut, prices, answer.trim());

        showToast(ok ? "Cotización respondida correctamente" : "No se pudo responder", ok ? "ok" : "error");

        onDone();

    };

    return (

        <QuoteCard quote={quote} who={who}>
        
            {canAnswer ? (
        
                <View style={{ gap: 6 }}>
        
                    {quote.items.map((it) => (
                
                        <TextField key={it.id} label={`Precio de ${it.name}`} value={prices[it.id]} onChangeText={(t) => setPrices((p) => ({ ...p, [it.id]: t.replace(/\D/g, "") }))} keyboardType="numeric" />
                    
                    ))}
                    
                    <TextField label="Comentario" value={answer} onChangeText={setAnswer} multiline />
                    
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                    
                    <Button title="Responder" onPress={send} />
                
                </View>
            
            ) : null}
            
            {quote.answeredAt ? <Button title="Descargar PDF" variant="outline" onPress={onPdf} style={{ marginTop: 6 }} /> : null}
        
        </QuoteCard>
    
    );

}

const styles = StyleSheet.create({

    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: colors.background },

    content: { padding: 12, paddingBottom: 40, gap: 12 },

    panel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, gap: 4 },

    title: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary, marginBottom: 6 },

    section: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary, marginTop: 8 },

    muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },

    itemName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },

    status: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary, marginTop: 4 },

    total: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },

    pick: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingVertical: 6, borderTopWidth: 1, borderTopColor: colors.border },

    pickMain: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },

    box: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: colors.primary, alignItems: "center", justifyContent: "center" },

    boxOn: { backgroundColor: colors.primary },

    tick: { color: "#fff", fontSize: 13 },

    counter: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, textAlign: "right" },

    notice: { fontFamily: fonts.regular, fontSize: 13, color: colors.primary },

    error: { fontFamily: fonts.regular, fontSize: 12, color: colors.error },

});