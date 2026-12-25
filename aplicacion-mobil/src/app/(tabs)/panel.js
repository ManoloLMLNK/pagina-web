import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BarList, ChartCard, ColumnChart, LowStockList, StatCard, formatCompactCLP } from "../../components/AnalyticsWidgets";
import { useAuth } from "../../context/AuthContext";
import { useFocusRefresh } from "../../lib/useFocusRefresh";
import { colors, fonts, radius } from "../../theme/theme";
import { getOperationAndQuality, getSellerAnalytics } from "../../utils/analytics";
import { formatCLP } from "../../utils/currency";

//panel del vendedor accesos rapidos y analisis comercial operativo y de calidad

export default function Panel() {
    
    const { currentUser, users } = useAuth();
    
    const router = useRouter();
    
    useFocusRefresh();

    if (!currentUser) return null;

    //se calcula cada vez q se entra a la pantalla para ver datos nuevos
    
    const data = getSellerAnalytics(currentUser.rut);
    
    const extra = getOperationAndQuality(users, currentUser.rut);

    const links = [
    
        ["receipt-outline", "Mis ventas", "/ventas"],
    
        ["document-attach-outline", "Reportes", "/reportes"],
    
        ["cube-outline", "Mis productos", "/administrar/productos"],
    
        ["construct-outline", "Mis servicios", "/administrar/servicios"],
    
        ["document-text-outline", "Cotizaciones", "/cotizaciones"],
    
        ["chatbubbles-outline", "Mensajes", "/mensajes"],
    
        ["help-circle-outline", "Preguntas pendientes", "/moderacion"],
    
        ["business-outline", "Mi empresa", "/mi-empresa"],
    
    ];

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
            <Text style={styles.title}>Panel de ventas</Text>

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
            
                <StatCard label="Ingresos (sin IVA)" value={data.revenue} format={formatCLP} />
            
                <StatCard label="Unidades vendidas" value={data.unitsSold} />
            
                <StatCard label="Pedidos recibidos" value={data.orderCount} />
            
                <StatCard label="Mis publicaciones" value={data.itemCount} />
            
            </View>
            
            <ChartCard title="Ventas por mes"><ColumnChart data={data.salesByMonth} format={formatCompactCLP} /></ChartCard>
            
            <ChartCard title="Lo más vendido (unidades)"><BarList data={data.topItems} /></ChartCard>
            
            <ChartCard title="Inventario crítico (menos de 10)"><LowStockList data={data.lowStock} /></ChartCard>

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