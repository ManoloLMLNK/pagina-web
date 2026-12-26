import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import Button from "../components/Button";
import TextField from "../components/TextField";
import PhoneField from "../components/PhoneField";
import { useAuth } from "../context/AuthContext";
import { getPublications } from "../data/catalog";
import { useStoredList } from "../lib/useStoredList";
import { sameRut } from "../utils/rutMatch";
import { isValidEmail, isValidPhone } from "../utils/validators";
import { stackHeader } from "../lib/headerOptions";
import { colors, fonts, radius } from "../theme/theme";

//las empresas de la persona donde su RUT es el del emprendedor o donde un administrador la asigno cm empleada

export default function MiEmpresa() {
    
    const { currentUser } = useAuth();
    
    const router = useRouter();
    
    const { items: empresas, updateItem } = useStoredList("compraya_empresas");
    
    const [editing, setEditing] = useState(null); //copia de la empresa q se edita
    
    const [errors, setErrors] = useState({});
    
    const [saved, setSaved] = useState(false);

    if (!currentUser) return null;

    const isOwner = (e) => sameRut(e.emprendedor?.rut, currentUser.rut);
    
    const isAssigned = (e) => currentUser.empresaId !== undefined && currentUser.empresaId !== "" && String(e.id) === String(currentUser.empresaId);
    
    const misEmpresas = empresas.filter((e) => isOwner(e) || isAssigned(e));

    const mine = getPublications().filter((p) => p.sellerRut === currentUser.rut);
    
    const productos = mine.filter((p) => p.tipo === "productos").length;
    
    const servicios = mine.filter((p) => p.tipo === "servicios").length;

    const startEdit = (empresa) => {
    
        setSaved(false);
    
        setErrors({});
    
        setEditing({ ...empresa, emprendedor: { ...(empresa.emprendedor ?? {}) } });
    
    };

    const setField = (field) => (text) => setEditing((prev) => ({ ...prev, [field]: text }));
    
    const setOwner = (field) => (text) => setEditing((prev) => ({ ...prev, emprendedor: { ...prev.emprendedor, [field]: text } }));

    const save = () => {
    
        const errs = {};
    
        if (!editing.nombre?.trim()) errs.nombre = "Campo obligatorio.";
    
        if (editing.correo && !isValidEmail(editing.correo)) errs.correo = "Correo no válido.";
    
        if (editing.telefono && !isValidPhone(editing.telefono)) errs.telefono = "Escribe los 8 dígitos del número (después de +569).";
    
        if (editing.emprendedor?.correo && !isValidEmail(editing.emprendedor.correo)) errs.ownerCorreo = "Correo no válido.";
    
        if (editing.emprendedor?.telefono && !isValidPhone(editing.emprendedor.telefono)) errs.ownerTelefono = "Escribe los 8 dígitos del número (después de +569).";
    
        if (Object.keys(errs).length > 0) return setErrors(errs);

        //el emprendedor no puede dejar de ser el emprendedor
    
        if (!sameRut(editing.emprendedor?.rut, currentUser.rut)) {
    
            return setErrors({ general: "El RUT del emprendedor debe ser el tuyo. Si necesitas cambiarlo, pídeselo a un administrador." });
    
        }
    
        updateItem(editing.id, editing);
    
        setEditing(null);
    
        setSaved(true);
    
    };

    if (editing) {
    
        const o = editing.emprendedor ?? {};
    
        return (
    
            <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            
                <Stack.Screen options={stackHeader} />
            
                <Text style={styles.title}>Editar empresa</Text>
            
                {errors.general ? <Text style={styles.error}>{errors.general}</Text> : null}
            
                <TextField label="Nombre *" value={editing.nombre ?? ""} onChangeText={setField("nombre")} error={errors.nombre} />
            
                <TextField label="RUT de la empresa" value={editing.rut ?? ""} editable={false} />
            
                <TextField label="Ofrece" value={editing.tipoBien ?? ""} onChangeText={setField("tipoBien")} />
            
                <TextField label="Correo" value={editing.correo ?? ""} onChangeText={setField("correo")} keyboardType="email-address" autoCapitalize="none" error={errors.correo} />
            
                <PhoneField value={editing.telefono ?? ""} onChange={setField("telefono")} error={errors.telefono} />
            
                <TextField label="Página web" value={editing.paginaWeb ?? ""} onChangeText={setField("paginaWeb")} autoCapitalize="none" />
            
                <TextField label="Dirección local" value={editing.direccion ?? ""} onChangeText={setField("direccion")} />
            
                <TextField label="Comuna" value={editing.comuna ?? ""} onChangeText={setField("comuna")} />
            
                <TextField label="Región" value={editing.region ?? ""} onChangeText={setField("region")} />

                <Text style={styles.section}>Tu información en la empresa</Text>
            
                <TextField label="Cargo" value={o.cargo ?? ""} onChangeText={setOwner("cargo")} />
            
                <PhoneField value={o.telefono ?? ""} onChange={setOwner("telefono")} error={errors.ownerTelefono} />
            
                <TextField label="Correo" value={o.correo ?? ""} onChangeText={setOwner("correo")} keyboardType="email-address" autoCapitalize="none" error={errors.ownerCorreo} />
            
                <TextField label="Dirección" value={o.direccion ?? ""} onChangeText={setOwner("direccion")} />

                <Button title="Guardar cambios" onPress={save} />
            
                <Button title="Cancelar" variant="outline" onPress={() => setEditing(null)} style={{ marginTop: 8 }} />
            
            </ScrollView>
        
        );
    
    }

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>Mi empresa</Text>
        
            {saved ? <Text style={styles.ok}>Los datos de tu empresa se actualizaron correctamente.</Text> : null}

            {misEmpresas.length === 0 ? (
        
                <View style={styles.box}>
                
                    <Text style={styles.text}>Todavía no estás asociado a ninguna empresa.</Text>
                
                    <Text style={styles.muted}>Un administrador puede asignarte una empresa, o registrar tu RUT ({currentUser.rut}) en la información del emprendedor de la empresa.</Text>
                
                </View>
            
            ) : null}

            {misEmpresas.map((empresa) => {
            
                const owner = isOwner(empresa);
                
                return (
                
                    <View key={empresa.id} style={styles.box}>
                    
                        <Text style={styles.name}>{empresa.nombre}</Text>
                    
                        <Line label="RUT" value={empresa.rut} />
                    
                        <Line label="Ofrece" value={empresa.tipoBien} />
                    
                        <Line label="Correo" value={empresa.correo} />
                    
                        <Line label="Teléfono" value={empresa.telefono} />
                    
                        <Line label="Página web" value={empresa.paginaWeb} />
                    
                        <Line label="Dirección local" value={empresa.direccion} />
                    
                        <Line label="Ubicación" value={[empresa.comuna, empresa.region].filter(Boolean).join(", ")} />

                        <Text style={styles.section}>Tu información en la empresa</Text>
                    
                        <Line label="Cargo" value={(owner ? empresa.emprendedor?.cargo : currentUser.cargo) || "Sin cargo registrado"} />
                    
                        {owner ? (
                    
                            <>
                            
                                <Line label="Teléfono" value={empresa.emprendedor?.telefono} />
                            
                                <Line label="Correo" value={empresa.emprendedor?.correo} />
                            
                                <Line label="Dirección" value={empresa.emprendedor?.direccion} />
                            
                                <Button title="Editar empresa" onPress={() => startEdit(empresa)} style={{ marginTop: 10 }} />
                            
                            </>
                        
                        ) : (
                        
                            <Text style={styles.muted}>Solo el emprendedor de la empresa puede editar estos datos.</Text>
                        
                        )}
                    
                    </View>
                
                );
            
            })}

            <View style={styles.box}>
            
                <Text style={styles.name}>Mis publicaciones</Text>
            
                <Pressable onPress={() => router.push("/administrar/productos")}><Text style={styles.link}>Productos publicados: {productos}</Text></Pressable>
            
                <Pressable onPress={() => router.push("/administrar/servicios")}><Text style={styles.link}>Servicios publicados: {servicios}</Text></Pressable>
            
            </View>
        
        </ScrollView>
    
    );

}

function Line({ label, value }) {

    return <Text style={styles.text}><Text style={styles.bold}>{label}: </Text>{value || "—"}</Text>;

}

const styles = StyleSheet.create({

    content: { padding: 12, paddingBottom: 40, gap: 10 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    section: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary, marginTop: 10, marginBottom: 4 },

    box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14, gap: 3 },

    name: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary, marginBottom: 4 },

    text: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },

    bold: { fontFamily: fonts.semibold },

    muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 4 },

    link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary, paddingVertical: 4 },

    ok: { fontFamily: fonts.regular, fontSize: 13, color: colors.success },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginBottom: 8 },

});