import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Brand from "../../components/Brand";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import { useAuth } from "../../context/AuthContext";
import { colors, fonts, radius } from "../../theme/theme";
import { getAge } from "../../utils/age";
import { addressLabel } from "../../utils/shipping";

const ROLE_LABELS = { comprador: "Comprador", vendedor: "Vendedor", administrador: "Administrador" };

//cuenta datos personales y accesos las opciones de vendedor y admin

export default function Cuenta() {
    
    const { currentUser, logout } = useAuth();
    
    const router = useRouter();
    
    const [confirming, setConfirming] = useState(false);

    if (!currentUser) {
    
        return (
    
            <ScrollView contentContainerStyle={styles.content}>
            
                <Brand subtitle="Inicia sesión para comprar, vender y ver tus pedidos" />
            
                <Button title="Iniciar sesión" onPress={() => router.push("/login")} />
            
                <Button title="Crear cuenta" variant="outline" onPress={() => router.push("/registro")} style={{ marginTop: 10 }} />
            
            </ScrollView>
        
        );
    
    }

    const phones = currentUser.phones ?? (currentUser.phone ? [currentUser.phone] : []);
    
    const addresses = currentUser.addresses ?? [];
    
    const roles = (currentUser.roles ?? [currentUser.role]).map((r) => ROLE_LABELS[r] ?? r);
    
    const hasRole = (role) => currentUser.roles.includes(role);

    return (
    
        <ScrollView contentContainerStyle={styles.content}>
        
            <View style={styles.card}>
        
                <Text style={styles.name}>{currentUser.fullName}</Text>
        
                <Text style={styles.line}><Text style={styles.bold}>RUT: </Text>{currentUser.rut}</Text>
        
                <Text style={styles.line}><Text style={styles.bold}>Correo: </Text>{currentUser.email}</Text>
        
                <Text style={styles.line}>
        
                    <Text style={styles.bold}>Edad: </Text>
        
                    {currentUser.birthDate ? `${getAge(currentUser.birthDate)} años (${currentUser.birthDate})` : "—"}
        
                </Text>
        
                <Text style={styles.line}><Text style={styles.bold}>{roles.length > 1 ? "Roles" : "Rol"}: </Text>{roles.join(" y ")}</Text>

                <Text style={[styles.line, styles.bold]}>Teléfonos</Text>
        
                {phones.length > 0 ? phones.map((p) => <Text key={p} style={styles.item}>• {p}</Text>) : <Text style={styles.item}>—</Text>}

                <Text style={[styles.line, styles.bold]}>Direcciones</Text>
        
                {addresses.length > 0 ? addresses.map((a, i) => <Text key={i} style={styles.item}>• {addressLabel(a)}</Text>) : <Text style={styles.item}>—</Text>}
        
            </View>

            <MenuRow icon="receipt-outline" label="Mis compras" onPress={() => router.push("/pedidos")} />
        
            <MenuRow icon="heart-outline" label="Lista de deseos" onPress={() => router.push("/deseados")} />
        
            <MenuRow icon="chatbubbles-outline" label="Mensajes" onPress={() => router.push("/mensajes")} />
        
            <MenuRow icon="document-text-outline" label="Cotizaciones" onPress={() => router.push("/cotizaciones")} />
        
            {hasRole("vendedor") || hasRole("administrador") ? (
        
                <MenuRow icon="help-circle-outline" label="Preguntas y mensajes" onPress={() => router.push("/moderacion")} />
            
            ) : null}
            
            <MenuRow icon="settings-outline" label="Configuración (editar mis datos)" onPress={() => router.push("/configuracion")} />

            <Button title="Cerrar sesión" variant="outline" onPress={() => setConfirming(true)} style={{ marginTop: 16 }} />

            <ConfirmDialog
            
                visible={confirming}
                title="Cerrar sesión"
                message="¿Seguro que quieres salir de tu cuenta?"
                confirmLabel="Cerrar sesión"
                danger
                onCancel={() => setConfirming(false)}
                onConfirm={() => { setConfirming(false); logout(); }}
            
            />
        
        </ScrollView>
    
    );

}

function MenuRow({ icon, label, onPress }) {

    return (

        <Pressable onPress={onPress} style={styles.menu} accessibilityRole="button">
        
            <Ionicons name={icon} size={22} color={colors.primary} />
        
            <Text style={styles.menuText}>{label}</Text>
        
            <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        
        </Pressable>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 20, paddingBottom: 40, backgroundColor: colors.background, flexGrow: 1 },

    card: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: 16, marginBottom: 12 },

    name: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 6 },

    line: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginTop: 4 },

    bold: { fontFamily: fonts.semibold },

    item: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, marginLeft: 6, marginTop: 2 },

    menu: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, marginBottom: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },

    menuText: { flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.text },

});