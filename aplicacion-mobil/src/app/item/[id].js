import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../../components/Button";
import Gallery from "../../components/Gallery";
import ItemComments from "../../components/ItemComments";
import ItemGrid from "../../components/ItemGrid";
import ItemReviews from "../../components/ItemReviews";
import QuantitySelector from "../../components/QuantitySelector";
import SellerRating from "../../components/SellerRating";
import StarRating from "../../components/StarRating";
import WishlistButton from "../../components/WishlistButton";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { TIPOS, activeOffer, basePrice, getItemById, getRelated, priceOf } from "../../data/catalog";
import { stackHeader } from "../../lib/headerOptions";
import { showToast } from "../../lib/toast";
import { colors, fonts, radius } from "../../theme/theme";
import { formatCLP } from "../../utils/currency";
import { isoToDmy } from "../../utils/dates";
import { getReviewStats } from "../../utils/reviews";
import { specs } from "../../utils/specs";

const variantName = (v) => v.label ?? v.name ?? ([v.color, v.size].filter(Boolean).join(" · ") || String(v.id));

//detalle de una publicacion galeria precio variantes stock ficha tecnica y relacionados

export default function ItemDetail() {
    
    "use no memo";
    
    const { id } = useLocalSearchParams();
    
    const item = getItemById(String(id));

    return (
    
        <>
        
            <Stack.Screen options={stackHeader} />
        
            {item ? <Detail key={item.id} item={item} /> : <Text style={styles.notFound}>No se encontró la publicación.</Text>}
        
        </>
    
    );

}

function Detail({ item }) {

    "use no memo";

    const variants = item.variants ?? [];

    const [variantId, setVariantId] = useState(variants.find((v) => v.stock > 0)?.id ?? variants[0]?.id);

    const [quantity, setQuantity] = useState(1);

    const [notice, setNotice] = useState("");

    const [added, setAdded] = useState(false);

    const { addItem } = useCart();

    const { currentUser, users } = useAuth();

    const router = useRouter();

    const [, refreshStats] = useState(0);

    const stats = getReviewStats(item.id);

    const sellerName = item.sellerName ?? users.find((u) => u.rut === item.sellerRut)?.fullName;

    const variant = variants.find((v) => v.id === variantId);

    const stock = variant ? variant.stock : typeof item.stock === "number" ? item.stock : undefined;

    const soldOut = stock !== undefined && stock < 1;

    const maxQuantity = stock !== undefined ? Math.max(1, stock) : 99;

    const offer = activeOffer(item);

    const finalPrice = priceOf(item, variantId);

    const typeLabel = TIPOS[item.tipo]?.itemLabel ?? "Producto";

    const related = getRelated(item);

    const rows = specs(item);

    const stockText = soldOut

        ? "Sin stock"
    
        : stock === 1 ? "¡Última unidad disponible!" : stock <= 5 ? `¡Quedan solo ${stock} unidades!` : `${stock} unidades disponibles`;

    const addToCart = () => {
    
        const result = addItem(item, quantity, variantId);
    
        if (!result.ok) {
    
            setNotice(result.message ?? "No se pudo agregar al carrito");
    
            showToast(result.message ?? "No se pudo agregar al carrito", "error");
    
            setTimeout(() => setNotice(""), 3500);
    
            return;
    
        }
    
        setNotice(result.message ?? "");
    
        showToast("Agregado al carrito correctamente");
    
        setAdded(true);
    
        setTimeout(() => { setAdded(false); setNotice(""); }, 2000);
    
    };

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
            <Gallery images={item.images ?? []} name={item.name} />

            <View style={styles.panel}>
        
                <Text style={styles.title}>{item.title ?? item.name}</Text>
        
                <View style={styles.meta}>
        
                    <Text style={styles.muted}>ID del {typeLabel.toLowerCase()}: {item.displayId ?? item.id}</Text>
        
                    <WishlistButton itemId={item.id} />
        
                </View>
        
                {stats.count > 0 ? (
        
                    <View style={styles.meta}>
                    
                        <StarRating value={stats.average} size={15} />
                    
                        <Text style={styles.muted}>{stats.average.toFixed(1)} ({stats.count})</Text>
                    
                    </View>
                
                ) : (
                
                    <Text style={styles.muted}>Sin reseñas todavía</Text>
                
                )}
            
            </View>

            <View style={styles.panel}>
            
                {offer ? (
            
                    <Text style={styles.offer}>Oferta -{offer.percent}% · hasta {isoToDmy(offer.until)}</Text>
                
                ) : null}
                
                <View style={styles.priceRow}>
                
                    <Text style={styles.price}>{formatCLP(finalPrice)}</Text>
                
                    {offer ? <Text style={styles.old}>{formatCLP(basePrice(item, variantId))}</Text> : null}
                
                </View>

                {variants.length > 0 ? (
                
                    <View style={{ marginTop: 10 }}>
                    
                        <Text style={styles.label}>Opciones</Text>
                    
                        <View style={styles.chips}>
                    
                            {variants.map((v) => (
                    
                                <Pressable
                                
                                    key={v.id}
                                    onPress={() => { setVariantId(v.id); setQuantity(1); }}
                                    style={[styles.chip, v.id === variantId && styles.chipOn, v.stock < 1 && { opacity: 0.45 }]}
                                    accessibilityLabel={`Opción ${variantName(v)}`}
                                
                                >
                                
                                    <Text style={[styles.chipText, v.id === variantId && { color: "#fff" }]}>{variantName(v)}</Text>
                                
                                </Pressable>
                            
                            ))}
                        
                        </View>
                    
                    </View>
                
                ) : null}

                {stock !== undefined ? (
                
                    <Text style={[styles.stock, { color: soldOut ? colors.error : stock <= 5 ? colors.warning : colors.success }]}>{stockText}</Text>
                
                ) : null}

                {!soldOut ? (
                
                    <View style={styles.qtyRow}>
                    
                        <Text style={styles.label}>Cantidad</Text>
                    
                        <QuantitySelector value={quantity} onChange={setQuantity} max={maxQuantity} />
                    
                    </View>
                
                ) : null}

                {notice ? <Text style={styles.notice} accessibilityRole="alert">{notice}</Text> : null}
                
                <Button title={soldOut ? "Sin stock" : added ? "Agregado al carro" : "Agregar al carro"} onPress={addToCart} disabled={soldOut} />
                
                {item.sellerRut && item.sellerRut !== currentUser?.rut ? (
                
                    <View style={styles.links}>
                    
                        <Pressable onPress={() => router.push(`/cotizaciones?item=${item.id}`)}><Text style={styles.link}>Solicitar cotización</Text></Pressable>
                    
                        <Pressable onPress={() => router.push(`/mensajes?con=${item.sellerRut}&tipoTema=producto&temaId=${encodeURIComponent(item.id)}&tema=${encodeURIComponent(item.name)}`)}><Text style={styles.link}>Preguntar al vendedor</Text></Pressable>
                    
                    </View>
                
                ) : null}
            
            </View>

            {item.description ? (
            
                <View style={styles.panel}>
                
                    <Text style={styles.subtitle}>Descripción</Text>
                
                    <Text style={styles.text}>{item.description}</Text>
                
                </View>
            
            ) : null}

            {rows.length > 0 ? (
            
                <View style={styles.panel}>
                
                    <Text style={styles.subtitle}>Ficha técnica</Text>
                
                    {rows.map(([name, value]) => (
                
                        <View key={name} style={styles.specRow}>
                        
                            <Text style={styles.specName}>{name}</Text>
                        
                            <Text style={styles.specValue}>{value}</Text>
                        
                        </View>
                    
                    ))}
                
                </View>
            
            ) : null}

            {item.sellerRut ? <SellerRating sellerRut={item.sellerRut} sellerName={sellerName ?? "Vendedor"} /> : null}
            
            <ItemReviews key={`reviews-${item.id}-${currentUser?.rut}`} itemId={item.id} onChange={() => refreshStats((n) => n + 1)} />
            
            <ItemComments key={`comments-${item.id}`} itemId={item.id} sellerRut={item.sellerRut} />

            {related.length > 0 ? (
            
                <>
                
                    <Text style={[styles.subtitle, { marginTop: 8 }]}>Relacionados</Text>
                
                    <View style={{ marginHorizontal: -8 }}><ItemGrid items={related} /></View>
                
                </>
            
            ) : null}
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({

    notFound: { fontFamily: fonts.regular, color: colors.muted, padding: 16 },

    content: { padding: 12, paddingBottom: 40, gap: 12 },

    panel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14 },

    title: { fontFamily: fonts.serif, fontSize: 18, color: colors.primary, marginBottom: 6 },

    meta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },

    offer: { fontFamily: fonts.semibold, fontSize: 13, color: colors.error, marginBottom: 2 },

    priceRow: { flexDirection: "row", alignItems: "baseline", gap: 10 },

    price: { fontFamily: fonts.semibold, fontSize: 26, color: colors.text },

    old: { fontFamily: fonts.regular, fontSize: 15, color: colors.muted, textDecorationLine: "line-through" },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },

    chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.surface },

    chipOn: { backgroundColor: colors.primary },

    chipText: { fontFamily: fonts.regular, fontSize: 13, color: colors.primary },

    stock: { fontFamily: fonts.semibold, fontSize: 14, marginTop: 12 },

    qtyRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: 12 },

    links: { flexDirection: "row", justifyContent: "center", gap: 20, marginTop: 10 },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    notice: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginBottom: 8, textAlign: "center" },

    subtitle: { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginBottom: 6 },

    text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.text },

    specRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6, borderTopWidth: 1, borderTopColor: colors.border, gap: 12 },

    specName: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

    specValue: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, flexShrink: 1, textAlign: "right" },

});