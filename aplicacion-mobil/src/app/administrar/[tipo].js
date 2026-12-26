import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../../components/Button";
import ConfirmDialog from "../../components/ConfirmDialog";
import SearchBar from "../../components/SearchBar";
import { useAuth } from "../../context/AuthContext";
import { TIPOS, categoryLabel, getPublications, removePublication } from "../../data/catalog";
import { stackHeader } from "../../lib/headerOptions";
import { showToast } from "../../lib/toast";
import { useFocusRefresh } from "../../lib/useFocusRefresh";
import { colors, fonts, radius } from "../../theme/theme";
import { formatCLP } from "../../utils/currency";
import { matchesSearch } from "../../utils/search";

//cn menos de 10 unidades se avisa q queda poco

const LOW_STOCK = 9;

function StockBadge({ stock, prefix }) {
    
    if (typeof stock !== "number") return null;
    
    const [label, color] = stock === 0 ? ["Agotado", colors.error] : stock <= LOW_STOCK ? [`Quedan ${stock}`, colors.warning] : [`${stock} disponibles`, colors.success];
    
    return (
    
        <View style={[styles.badge, { backgroundColor: color }]}>
        
            <Text style={styles.badgeText}>{prefix ? `${prefix}: ` : ""}{label}</Text>
        
        </View>
    
    );

}

//gestion el vendedor administra sus publicaciones

export default function Administrar() {
    
    "use no memo";
    
    const { tipo: rawTipo } = useLocalSearchParams();
    
    const tipo = rawTipo === "servicios" ? "servicios" : "productos";
    
    const { currentUser } = useAuth();
    
    const router = useRouter();
    
    const refresh = useFocusRefresh();
    
    const [search, setSearch] = useState("");
    
    const [toDelete, setToDelete] = useState(null);
    
    const [notice, setNotice] = useState("");

    if (!currentUser) return null;

    const isAdmin = currentUser.roles?.includes("administrador") || currentUser.role === "administrador";
    
    const title = isAdmin ? `Administrar ${TIPOS[tipo].label.toLowerCase()}` : `Mis ${TIPOS[tipo].label.toLowerCase()}`;

    const rows = getPublications()
    
        .filter((p) => p.tipo === tipo && (isAdmin || p.sellerRut === currentUser.rut))
        
        .filter((p) => matchesSearch([p.name, p.sellerName ?? ""], search));

    //se borra cn la publicacion completa
    
    const confirmDelete = () => {
        
        const item = toDelete;
        
        if (!item) return;
        
        const list = removePublication(String(item["id"]));
        
        if (!list) { setNotice("No se pudo eliminar. Intenta de nuevo."); showToast("No se pudo eliminar", "error"); }
        
        else showToast("Eliminado correctamente");
        
        setToDelete(null);
        
        refresh();
    
    };

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>{title}</Text>

            <SearchBar onChangeText={setSearch} placeholder={`Buscar en ${TIPOS[tipo].label.toLowerCase()}`} />
        
            <Button title={`+ Agregar ${TIPOS[tipo].itemLabel.toLowerCase()}`} onPress={() => router.push(`/publicar?tipo=${tipo}`)} style={{ marginVertical: 8 }} />

            {notice ? <Text style={styles.error}>{notice}</Text> : null}

            {rows.length === 0 ? (
        
                <Text style={styles.muted}>
                
                    {search ? "No se encontraron resultados." : isAdmin
                
                        ? `Todavía no hay ${TIPOS[tipo].label.toLowerCase()} publicados por vendedores.`
                        
                        : `Aún no has publicado ${TIPOS[tipo].label.toLowerCase()}. Pulsa "+ Agregar" para crear el primero.`}
                
                </Text>
            
            ) : null}

            {rows.map((p) => {
            
                const own = p.sellerRut === currentUser.rut;
            
                return (
                
                    <View key={p.id} style={styles.card}>
                    
                        <View style={styles.top}>
                    
                            {p.images?.[0] ? <Image source={{ uri: p.images[0] }} style={styles.photo} /> : <View style={[styles.photo, styles.noPhoto]}><Text style={styles.muted}>Sin foto</Text></View>}
                    
                            <View style={{ flex: 1 }}>
                    
                                <Pressable onPress={() => router.push(`/item/${p.id}`)}><Text style={styles.name}>{p.name}</Text></Pressable>
                    
                                <Text style={styles.muted}>{categoryLabel(p)}</Text>
                    
                                <Text style={styles.price}>{formatCLP(p.price)}{p.offer ? `  ·  oferta -${p.offer.percent}%` : ""}</Text>
                    
                                {isAdmin ? <Text style={styles.muted}>Publicado por {p.sellerName}</Text> : null}
                    
                            </View>
                    
                        </View>

                        {tipo === "productos" ? (
                    
                            <View style={styles.badges}>
                            
                                {p.variants?.length ? p.variants.map((v) => <StockBadge key={v.id} stock={v.stock} prefix={v.name} />) : <StockBadge stock={p.stock} />}
                            
                            </View>
                        
                        ) : null}

                        <View style={styles.actions}>
                        
                            {own ? <Button title="Editar" variant="outline" style={{ flex: 1 }} onPress={() => router.push(`/publicar?tipo=${tipo}&id=${p.id}`)} /> : null}
                        
                            {isAdmin || own ? <Button title="Eliminar" variant="danger" style={{ flex: 1 }} onPress={() => setToDelete(p)} /> : null}
                        
                        </View>
                    
                    </View>
                
                );
            
            })}

            <ConfirmDialog
            
                visible={Boolean(toDelete)}
                title={`Eliminar ${TIPOS[tipo].itemLabel.toLowerCase()}`}
                message={toDelete ? `¿Seguro que quieres eliminar "${toDelete.name}"?${toDelete.sellerRut !== currentUser.rut ? ` Fue publicado por ${toDelete.sellerName}.` : ""}` : ""}
                confirmLabel="Eliminar"
                danger
                onCancel={() => setToDelete(null)}
                onConfirm={confirmDelete}
            
            />
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 12, paddingBottom: 40, gap: 6 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 4 },

    muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error },

    card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, gap: 8, marginTop: 6 },

    top: { flexDirection: "row", gap: 12 },

    photo: { width: 64, height: 64, borderRadius: radius.sm },

    noPhoto: { backgroundColor: colors.soft, alignItems: "center", justifyContent: "center" },

    name: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text },

    price: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary, marginTop: 2 },

    badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },

    badge: { borderRadius: 999, paddingVertical: 2, paddingHorizontal: 10 },

    badgeText: { fontFamily: fonts.regular, fontSize: 12, color: "#fff" },

    actions: { flexDirection: "row", gap: 8 },

});