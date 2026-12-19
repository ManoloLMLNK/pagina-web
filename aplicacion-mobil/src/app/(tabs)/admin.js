import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BarList, ChartCard, ColumnChart, StatCard, formatCompactCLP } from "../../components/AnalyticsWidgets";
import { useAuth } from "../../context/AuthContext";
import { useFocusRefresh } from "../../lib/useFocusRefresh";
import { colors, fonts, radius } from "../../theme/theme";
import { getAdminAnalytics, getOperationAndQuality } from "../../utils/analytics";
import { formatCLP } from "../../utils/currency";

//panel del administrador accesos a la gestion y analisis de toda la plataforma

export default function Admin() {
    
    const { currentUser, users } = useAuth();
    
    const router = useRouter();
    
    useFocusRefresh();

    if (!currentUser) return null;

    const data = getAdminAnalytics(users);
    
    const extra = getOperationAndQuality(users);

    const links = [
    
        ["receipt-outline", "Historial de ventas", "/ventas"],
    
        ["document-attach-outline", "Reportes PDF", "/reportes"],
    
        ["people-outline", "Usuarios y clientes", "/usuarios"],
    
        ["business-outline", "Empresas", "/empresas"],
    
        ["albums-outline", "Categorías", "/categorias"],
    
        ["cube-outline", "Productos", "/administrar/productos"],
    
        ["construct-outline", "Servicios", "/administrar/servicios"],
    
        ["help-circle-outline", "Preguntas y mensajes", "/moderacion"],
    
    ];

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
            <Text style={styles.title}>Panel de administración</Text>

            <View style={styles.links}>
        
                {links.map(([icon, label, to]) => (
        
                    <Pressable key={to} onPress={() => router.push(to)} style={styles.link} accessibilityRole="button">
                    
                        <Ionicons name={icon} size={20} color={colors.primary} />
                    
                        <Text style={styles.linkText}>{label}</Text>
                    
                    </Pressable>
                
                ))}
            
            </View>

            <Text style={styles.section}>Análisis comercial</Text>
            
            <View style={styles.grid}>
            
                <StatCard label="Ganancia de la plataforma (5%)" value={data.commission} format={formatCLP} />
            
                <StatCard label="Total vendido (con IVA)" value={data.totalSold} format={formatCLP} />
            
                <StatCard label="Pedidos vigentes" value={data.orderCount} />
            
                <StatCard label="Usuarios registrados" value={data.userCount} />
            
            </View>
            
            <ChartCard title="Ventas por mes"><ColumnChart data={data.salesByMonth} format={formatCompactCLP} /></ChartCard>
            
            <ChartCard title="Lo más vendido (unidades)"><BarList data={data.topItems} /></ChartCard>
            
            <ChartCard title="Usuarios por rol"><BarList data={data.usersByRole} /></ChartCard>

            <Text style={styles.section}>Análisis operativo</Text>
            
            <View style={styles.grid}>
            
                <StatCard label="Días promedio de entrega" value={extra.deliveryDays} />
            
            </View>
            
            <ChartCard title="Pedidos por estado"><BarList data={extra.ordersByState} /></ChartCard>
            
            <ChartCard title="Despachos por empresa de transporte"><BarList data={extra.byCarrier} /></ChartCard>
            
            <ChartCard title="Despachos por región"><BarList data={extra.byRegion} /></ChartCard>

            <Text style={styles.section}>Análisis de calidad</Text>
            
            <View style={styles.grid}>
            
                <StatCard label="Calificación promedio" value={extra.rating} />
            
                <StatCard label="Tasa de devoluciones" value={extra.returnRate} format={(v) => `${v}%`} />
            
                <StatCard label="Preguntas sin respuesta (+48 h)" value={extra.lateQuestions} />
            
                <StatCard label="Mensajes sin respuesta (+48 h)" value={extra.lateChats} />
            
            </View>
            
            <ChartCard title="Reseñas por estrellas"><BarList data={extra.stars} /></ChartCard>
            
            <ChartCard title="Alerta: publicaciones bajo 3 estrellas"><BarList data={extra.lowRated} /></ChartCard>
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 12, paddingBottom: 40, gap: 12 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    section: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary, marginTop: 8 },

    links: { flexDirection: "row", flexWrap: "wrap", gap: 8 },

    link: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 10, paddingHorizontal: 12, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },

    linkText: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },

    grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },

});