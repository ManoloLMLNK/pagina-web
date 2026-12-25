import { Stack } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import SelectField from "../components/SelectField";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { useStoredList } from "../lib/useStoredList";
import { colors, fonts, radius } from "../theme/theme";
import { getAdminAnalytics, orderDate } from "../utils/analytics";
import { formatCLP } from "../utils/currency";
import { dmyInput, dmyToIso, orderDateText } from "../utils/dates";
import { getPendingChats, getQuestions, hoursSince } from "../utils/moderation";
import { CANCELLED, TRANSACTION_STATES, getAllOrders, orderSellerRut, refundedAmount, transactionStatus } from "../utils/orders";
import { generateHistoryPDF } from "../utils/pdf";
import { companiesReport, inventoryReport, platformReport, usersReport } from "../utils/reports";
import { matchesSearch } from "../utils/search";

const EMPTY = { from: "", to: "", product: "", status: "Todas" };

//consultas cn filtros el administrador ve todo y el vendedor solo lo suyo

export default function Reportes() {
    
    const { currentUser, users } = useAuth();
    
    const { items: empresas } = useStoredList("compraya_empresas");
    
    const [filters, setFilters] = useState(EMPTY);
    
    const [busy, setBusy] = useState("");

    if (!currentUser) return null;

    const isAdmin = currentUser.role === "administrador" || currentUser.roles?.includes("administrador");
    
    const userName = (rut) => users.find((u) => u.rut === rut)?.fullName ?? rut;
    
    const set = (field) => (v) => setFilters((p) => ({ ...p, [field]: v }));

    const fromIso = dmyToIso(filters.from);
    
    const toIso = dmyToIso(filters.to);
    
    const inRange = (date) =>
    
        (!fromIso || (date && date >= new Date(`${fromIso}T00:00:00`))) &&
    
        (!toIso || (date && date <= new Date(`${toIso}T23:59:59`)));

    const matchesProduct = (name) => !filters.product.trim() || matchesSearch([name], filters.product);

    const orders = getAllOrders()
    
        .filter((o) => isAdmin || orderSellerRut(o) === currentUser.rut)
        
        .filter((o) => inRange(orderDate(o)))
        
        .filter((o) => filters.status === "Todas" || transactionStatus(o) === filters.status)
        
        .filter((o) => !filters.product.trim() || (o.items ?? []).some((it) => matchesProduct(it.name)));

    const carriers = new Map();
    
    orders.filter((o) => o.requiereDespacho && o.estado !== CANCELLED).forEach((o) => {
    
        const name = o.transportista || "Sin asignar";
    
        const g = carriers.get(name) ?? { count: 0, total: 0 };
    
        carriers.set(name, { count: g.count + 1, total: g.total + (o.total ?? 0) });
    
    });

    const noTracking = orders.filter((o) => o.requiereDespacho && o.estado !== CANCELLED && !o.seguimiento);
    
    const returns = orders.filter((o) => o.devolucion?.estado === "Aprobada");
    
    const refunded = orders.reduce((s, o) => s + refundedAmount(o), 0);
    
    const questions = getQuestions().filter((q) => !q.reply && (isAdmin || q.sellerRut === currentUser.rut) && inRange(new Date(q.date)) && matchesProduct(q.itemName));
    
    const chats = getPendingChats(users).filter((m) => (isAdmin || m.to === currentUser.rut) && inRange(new Date(m.date)));
    
    const itemsText = (o) => (o.items ?? []).map((it) => `${it.name} x ${it.quantity}`).join(", ");

    const run = async (id, fn) => {
    
        setBusy(id);
    
        try {
    
            const r = await fn();
    
            if (r && r.ok === false) Alert.alert("No se pudo crear el PDF", r.error ?? "Intenta de nuevo.");
    
        } catch {
    
            Alert.alert("No se pudo crear el PDF", "Intenta de nuevo.");
    
        }
    
        setBusy("");
    
    };

    const statusOptions = ["Todas", ...TRANSACTION_STATES].map((s) => ({ value: s, label: s }));

    const extras = [
    
        ["plataforma", "Resumen de la plataforma", () => platformReport(getAdminAnalytics(users))],
    
        ["usuarios", "Usuarios", () => usersReport(users, empresas)],
    
        ["empresas", "Empresas", () => companiesReport(empresas, users)],
    
        ["inventario", "Publicaciones e inventario", () => inventoryReport()],
    
    ];

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>Reportes y consultas</Text>

            <View style={styles.box}>
        
                <TextField label="Desde (dd/mm/aaaa)" value={filters.from} onChangeText={(v) => set("from")(dmyInput(v))} keyboardType="number-pad" placeholder="31/01/2026" />
        
                <TextField label="Hasta (dd/mm/aaaa)" value={filters.to} onChangeText={(v) => set("to")(dmyInput(v))} keyboardType="number-pad" placeholder="31/12/2026" />
        
                <TextField label="Buscar producto" value={filters.product} onChangeText={set("product")} />
        
                <SelectField label="Estado" value={filters.status} options={statusOptions} onChange={set("status")} />
        
                <Button title="Limpiar filtros" variant="outline" onPress={() => setFilters(EMPTY)} />
        
                <Button
        
                    title="Exportar PDF de transacciones"
                    disabled={orders.length === 0 || Boolean(busy)}
                    loading={busy === "tx"}
                    onPress={() => run("tx", () => generateHistoryPDF(orders, "Reporte de transacciones", (o) => userName(o.buyerRut)))}
                    style={{ marginTop: 8 }}
                
                />
            
            </View>

            <Section title={`Transacciones (${orders.length})`}>
            
                {orders.map((o) => <Row key={`${o.buyerRut}-${o.id}`} lines={[`#${o.id} · ${orderDateText(o)} · ${transactionStatus(o)}`, `Cliente: ${userName(o.buyerRut)}`, itemsText(o), `Total: ${formatCLP(o.total ?? 0)}`]} />)}
            
                {orders.length === 0 ? <Empty /> : null}
            
            </Section>

            <Section title="Por empresa de transporte">
            
                {[...carriers].map(([name, g]) => <Row key={name} lines={[name, `${g.count} pedidos · ${formatCLP(g.total)}`]} />)}
            
                {carriers.size === 0 ? <Empty /> : null}
            
            </Section>

            <Section title={`Devoluciones aprobadas (${returns.length})`}>
            
                <Text style={styles.text}>Capital reintegrado (devoluciones y cancelaciones): <Text style={styles.bold}>{formatCLP(refunded)}</Text></Text>
            
                {returns.map((o) => <Row key={`${o.buyerRut}-${o.id}`} lines={[`#${o.id} · ${userName(o.buyerRut)}`, itemsText(o), `Motivo: ${o.devolucion.motivo}`, `Reembolso: ${formatCLP(refundedAmount(o))}`]} />)}
            
                {returns.length === 0 ? <Empty /> : null}
            
            </Section>

            <Text style={styles.title}>Registros pendientes</Text>
            
            <Section title="Despachos sin número de seguimiento">
            
                {noTracking.map((o) => <Row key={`${o.buyerRut}-${o.id}`} lines={[`#${o.id} · ${userName(o.buyerRut)}`, o.estado]} />)}
            
                {noTracking.length === 0 ? <Empty /> : null}
            
            </Section>
            
            <Section title="Preguntas sin respuesta">
            
                {questions.map((q) => <Row key={`${q.itemId}-${q.id}`} lines={[q.itemName, q.text, `${hoursSince(q.date)} h`]} />)}
            
                {questions.length === 0 ? <Empty /> : null}
            
            </Section>
            
            <Section title="Mensajes sin respuesta">
            
                {chats.map((m, i) => <Row key={i} lines={[`${userName(m.from)} → ${userName(m.to)}`, m.text, `${hoursSince(m.date)} h`]} />)}
            
                {chats.length === 0 ? <Empty /> : null}
            
            </Section>

            {isAdmin ? (
            
                <Section title="Otros reportes en PDF (administrador)">
                
                    {extras.map(([id, name, fn]) => (
                
                        <Button key={id} title={name} variant="outline" loading={busy === id} disabled={Boolean(busy)} onPress={() => run(id, fn)} style={{ marginTop: 6 }} />
                    
                    ))}
                
                </Section>
            
            ) : null}
        
        </ScrollView>
    
    );

}

const Section = ({ title, children }) => (

    <View style={styles.box}>
    
        <Text style={styles.name}>{title}</Text>
    
        {children}
    
    </View>

);

const Empty = () => <Text style={styles.muted}>No hay registros.</Text>;

const Row = ({ lines }) => (

    <View style={styles.row}>
    
        {lines.map((l, i) => <Text key={i} style={[styles.text, i === 0 && styles.bold]}>{l}</Text>)}
    
    </View>

);

const styles = StyleSheet.create({

    content: { padding: 12, paddingBottom: 40, gap: 10 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, gap: 4 },

    name: { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginBottom: 4 },

    row: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 6 },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },

    bold: { fontFamily: fonts.semibold },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },

});