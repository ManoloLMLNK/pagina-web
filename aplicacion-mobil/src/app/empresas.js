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
import { sameRut } from "../utils/rutMatch";
import { matchesSearch } from "../utils/search";

const ROLE_LABELS = { administrador: "Administrador", vendedor: "Vendedor", comprador: "Comprador" };

//lista de empresas buscar agregar editar y eliminar

export default function Empresas() {
    
    const router = useRouter();
    
    const { users } = useAuth();
    
    const { items: empresas, removeItem } = useStoredList("compraya_empresas");
    
    const [search, setSearch] = useState("");
    
    const [toDelete, setToDelete] = useState(null);

    const visible = empresas.filter((e) => matchesSearch([e.nombre, e.paginaWeb], search));

    const account = (e) => (e.emprendedor?.rut ? users.find((u) => sameRut(u.rut, e.emprendedor.rut)) : null);
    
    const staff = (e) => users.filter((u) => u.empresaId !== undefined && u.empresaId !== "" && String(u.empresaId) === String(e.id));

    return (
    
        <View style={{ flex: 1, backgroundColor: colors.background }}>
        
            <Stack.Screen options={stackHeader} />
        
            <SearchBar placeholder="Buscar por nombre o página web" onChangeText={setSearch} />
        
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
                <View style={styles.head}>
        
                    <Text style={styles.title}>Empresas ({visible.length})</Text>
        
                    <Button title="+ Agregar" onPress={() => router.push("/empresa-form")} />
        
                </View>

                {visible.length === 0 ? <Text style={styles.muted}>No se encontraron empresas.</Text> : null}

                {visible.map((e) => {
        
                    const acc = account(e);
                    
                    const emp = staff(e);
                    
                    return (
                    
                        <View key={e.id} style={styles.box}>
                        
                            <Text style={styles.name}>{e.nombre}</Text>
                        
                            <Line label="RUT" value={e.rut} />
                        
                            <Line label="Ofrece" value={e.tipoBien} />
                        
                            <Line label="Teléfono" value={e.telefono} />
                        
                            <Line label="Correo" value={e.correo} />
                        
                            <Line label="Comuna" value={e.comuna} />
                        
                            <Line label="Página web" value={e.paginaWeb} />
                        
                            <Line label="Emprendedor" value={e.emprendedor?.nombre ? (e.emprendedor.cargo ? `${e.emprendedor.nombre} (${e.emprendedor.cargo})` : e.emprendedor.nombre) : ""} />
                        
                            <Line label="Cuenta vinculada" value={e.emprendedor?.rut ? (acc ? `${acc.fullName} (${ROLE_LABELS[acc.role] ?? acc.role})` : "Sin cuenta") : ""} />
                        
                            <Line label="Empleados" value={emp.map((u) => (u.cargo ? `${u.fullName} (${u.cargo})` : u.fullName)).join(", ")} />
                        
                            <View style={styles.actions}>
                        
                                <Pressable onPress={() => router.push(`/empresa-form?id=${encodeURIComponent(e.id)}`)} accessibilityRole="button"><Text style={styles.link}>Editar</Text></Pressable>
                        
                                <Pressable onPress={() => setToDelete(e)} accessibilityRole="button"><Text style={[styles.link, { color: colors.error }]}>Eliminar</Text></Pressable>
                        
                            </View>
                        
                        </View>
                    
                    );
                
                })}
            
            </ScrollView>

            <ConfirmDialog
            
                visible={Boolean(toDelete)}
                title="Eliminar empresa"
                message={toDelete ? `¿Seguro que quieres eliminar la empresa "${toDelete.nombre}"?` : ""}
                confirmLabel="Eliminar"
                danger
                onConfirm={() => { if (toDelete) removeItem(toDelete.id); setToDelete(null); }}
                onCancel={() => setToDelete(null)}
            
            />
        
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

    actions: { flexDirection: "row", gap: 20, marginTop: 8 },

    link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary, paddingVertical: 4 },

});