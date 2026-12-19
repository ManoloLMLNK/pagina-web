import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import SearchBar from "../components/SearchBar";
import { useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { useStoredList } from "../lib/useStoredList";
import { colors, fonts, radius } from "../theme/theme";
import { matchesSearch } from "../utils/search";

const ROLES = [
    
    { value: "administrador", label: "Administrador" },
    
    { value: "vendedor", label: "Vendedor" },
    
    { value: "comprador", label: "Comprador" },

];

//clientes y cuentas registradas el administrador cambia roles edita y elimina

export default function Usuarios() {
    
    const router = useRouter();
    
    const { users, currentUser, changeUserRoles, removeUser } = useAuth();
    
    const { items: clientes, removeItem } = useStoredList("compraya_clientes");
    
    const [search, setSearch] = useState("");
    
    const [toDelete, setToDelete] = useState(null);
    
    const [notice, setNotice] = useState("");

    //las cuentas q no estan en la lista de clientes tambien se muestran
    
    const accountRows = users
    
        .filter((u) => !clientes.some((c) => c.rut === u.rut))
        
        .map((u) => ({
        
            id: `cuenta-${u.rut}`, nombre: u.fullName, rut: u.rut, telefono: u.phones?.[0] ?? u.phone,
        
            correo: u.email, direccion: u.addresses?.[0], esCuenta: true,
        
        }));

    const rows = [...clientes, ...accountRows].filter((c) => matchesSearch([c.nombre, c.rut], search));

    const toggleRole = (account, role, checked) => {
    
        const roles = account.roles ?? [account.role];
    
        const next = checked ? [...roles, role] : roles.filter((r) => r !== role);
    
        const result = changeUserRoles(account.rut, next);
    
        if (!result.ok) setNotice(result.error);
    
    };

    const confirmDelete = () => {
    
        const row = toDelete;
    
        if (!row) return;
    
        if (users.some((u) => u.rut === row.rut)) {
    
            const result = removeUser(row.rut);
    
            if (!result.ok) {
    
                setToDelete(null);
    
                setNotice(result.error);
    
                return;
    
            }
    
        }
    
        if (!row.esCuenta) removeItem(row.id);
    
        setToDelete(null);
    
    };

    return (
    
        <View style={{ flex: 1, backgroundColor: colors.background }}>
        
            <Stack.Screen options={stackHeader} />
        
            <SearchBar placeholder="Buscar por nombre o RUT" onChangeText={setSearch} />
        
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
                <View style={styles.head}>
        
                    <Text style={styles.title}>Clientes ({rows.length})</Text>
        
                    <Button title="+ Agregar" onPress={() => router.push("/cliente-form")} />
        
                </View>

                {rows.length === 0 ? <Text style={styles.muted}>No se encontraron clientes.</Text> : null}

                {rows.map((row) => {
        
                    const account = users.find((u) => u.rut === row.rut);
                    
                    const roles = account ? account.roles ?? [account.role] : [];
                    
                    const isSelf = account?.rut === currentUser?.rut;
                    
                    return (
                    
                        <View key={row.id} style={styles.box}>
                        
                            <Text style={styles.name}>{row.nombre}</Text>
                        
                            <Line label="RUT" value={row.rut} />
                        
                            <Line label="Teléfono" value={row.telefono} />
                        
                            <Line label="Correo" value={row.correo} />
                        
                            <Line label="Dirección" value={row.direccion} />

                            <Text style={[styles.bold, styles.text, { marginTop: 6 }]}>Rol</Text>
                        
                            {account ? (
                        
                                <View style={styles.chips}>
                                
                                    {ROLES.map((r) => {
                                
                                        const on = roles.includes(r.value);
                                        
                                        return (
                                        
                                            <Pressable
                                        
                                                key={r.value}
                                                disabled={isSelf}
                                                onPress={() => toggleRole(account, r.value, !on)}
                                                accessibilityRole="checkbox"
                                                accessibilityState={{ checked: on, disabled: isSelf }}
                                                style={[styles.chip, on && styles.chipOn, isSelf && { opacity: 0.5 }]}
                                            
                                            >
                                            
                                                <Text style={[styles.chipText, on && { color: "#fff" }]}>{on ? "✓ " : ""}{r.label}</Text>
                                            
                                            </Pressable>
                                        
                                        );
                                    
                                    })}
                                
                                </View>
                            
                            ) : (
                            
                                <Text style={styles.text}>Sin cuenta</Text>
                            
                            )}

                            <View style={styles.actions}>
                            
                                <Pressable onPress={() => router.push(`/usuario-form?rut=${encodeURIComponent(row.rut)}`)} accessibilityRole="button"><Text style={styles.link}>Editar</Text></Pressable>
                            
                                <Pressable onPress={() => setToDelete(row)} accessibilityRole="button"><Text style={[styles.link, { color: colors.error }]}>Eliminar</Text></Pressable>
                            
                            </View>
                        
                        </View>
                    
                    );
                
                })}
            
            </ScrollView>

            <ConfirmDialog
            
                visible={Boolean(toDelete)}
                title="Eliminar cliente"
                message={toDelete ? `¿Seguro que quieres eliminar a "${toDelete.nombre}"?${users.some((u) => u.rut === toDelete.rut) ? " También se eliminará su cuenta." : ""}` : ""}
                confirmLabel="Eliminar"
                danger
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            
            />
            
            <ConfirmDialog visible={Boolean(notice)} title="No se pudo completar" message={notice} confirmLabel="Entendido" onConfirm={() => setNotice("")} />
        
        </View>
    
    );

}

function Line({ label, value }) {

    return <Text style={styles.text}><Text style={styles.bold}>{label}: </Text>{value || "—"}</Text>;

}

const styles = StyleSheet.create({

    content: { padding: 12, paddingBottom: 40, gap: 10 },

    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },

    box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, gap: 2 },

    name: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary, marginBottom: 4 },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },

    bold: { fontFamily: fonts.semibold },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },

    chip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.soft },

    chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },

    chipText: { fontFamily: fonts.regular, fontSize: 12, color: colors.text },

    actions: { flexDirection: "row", gap: 20, marginTop: 8 },

    link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary, paddingVertical: 4 },

});