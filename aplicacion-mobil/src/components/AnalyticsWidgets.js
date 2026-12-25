import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

export const NO_DATA = "No hay registros";

export function formatCompactCLP(value) {
    
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1).replace(".", ",")}M`;
    
    if (value >= 1000) return `$${Math.round(value / 1000)}k`;
    
    return `$${value}`;

}

const NoData = () => <Text style={styles.noData}>{NO_DATA}</Text>;

//tarjeta cn un numero si es 0 dice "No hay registros"

export function StatCard({ label, value, format = String }) {
    
    return (
    
        <View style={styles.stat}>
        
            <Text style={styles.statLabel}>{label}</Text>
        
            {value ? <Text style={styles.statValue}>{format(value)}</Text> : <NoData />}
        
        </View>
    
    );

}

export function ChartCard({ title, children }) {

    return (

        <View style={styles.card}>
        
            <Text style={styles.cardTitle}>{title}</Text>
        
            {children}
        
        </View>
    
    );

}

const CHART_HEIGHT = 120;

//columnas verticales

export function ColumnChart({ data, format = String }) {

    const max = Math.max(0, ...data.map((d) => d.value));

    if (max === 0) return <NoData />;

    return (

        <View style={styles.columns}>
        
            {data.map((d) => {
        
                const height = d.value > 0 ? Math.max(4, Math.round((d.value / max) * CHART_HEIGHT)) : 0;
                
                return (
                
                    <View key={d.label} style={styles.column}>
                    
                        <View style={{ height: CHART_HEIGHT + 16, justifyContent: "flex-end", alignItems: "center" }}>
                    
                            {d.value > 0 ? <Text style={styles.colValue}>{format(d.value)}</Text> : null}
                    
                            <View style={{ width: "70%", height, backgroundColor: colors.primary, borderTopLeftRadius: 4, borderTopRightRadius: 4 }} />
                    
                        </View>
                    
                        <Text style={styles.colLabel}>{d.label}</Text>
                    
                    </View>
                
                );
            
            })}
        
        </View>
    
    );

}

//barras horizontales

export function BarList({ data, format = String }) {

    const max = Math.max(0, ...data.map((d) => d.value));

    if (data.length === 0 || max === 0) return <NoData />;

    return (

        <View style={{ gap: 10 }}>
        
            {data.map((d, i) => (
        
                <View key={`${d.label}-${i}`}>
                
                    <View style={styles.barRow}>
                
                        <Text style={styles.barLabel} numberOfLines={1}>{d.label}</Text>
                
                        <Text style={[styles.barValue, !d.value && { color: colors.muted }]}>{d.value ? format(d.value) : NO_DATA}</Text>
                
                    </View>
                
                    {d.value > 0 ? (
                
                        <View style={styles.track}>
                        
                            <View style={[styles.fill, { width: `${(d.value / max) * 100}%` }]} />
                        
                        </View>
                    
                    ) : null}
                
                </View>
            
            ))}
        
        </View>
    
    );

}

//productos cn poco stock

export function LowStockList({ data }) {

    if (data.length === 0) return <NoData />;

    return (

        <View style={{ gap: 8 }}>
        
            {data.map((d, i) => (
        
                <View key={`${d.label}-${i}`} style={styles.barRow}>
                
                    <Text style={styles.barLabel} numberOfLines={1}>{d.label}</Text>
                
                    <Text style={[styles.barValue, { color: d.stock === 0 ? colors.error : colors.warning }]}>
                
                        {d.stock === 0 ? "Agotado" : `Quedan ${d.stock}`}
                
                    </Text>
                
                </View>
            
            ))}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    stat: { flexBasis: "47%", flexGrow: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12 },

    statLabel: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },

    statValue: { fontFamily: fonts.semibold, fontSize: 20, color: colors.text, marginTop: 2 },

    noData: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, paddingVertical: 4 },

    card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14 },

    cardTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text, marginBottom: 10 },

    columns: { flexDirection: "row", gap: 6 },

    column: { flex: 1, alignItems: "center" },

    colValue: { fontFamily: fonts.regular, fontSize: 10, color: colors.text },

    colLabel: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginTop: 2 },

    barRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },

    barLabel: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.text },

    barValue: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

    track: { height: 8, borderRadius: 4, backgroundColor: colors.soft, marginTop: 4 },

    fill: { height: "100%", borderRadius: 4, backgroundColor: colors.primary },

});