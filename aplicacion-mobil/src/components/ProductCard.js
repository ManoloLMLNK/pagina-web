import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { activeOffer, priceOf } from "../data/catalog";
import { colors, fonts, radius } from "../theme/theme";
import { formatCLP } from "../utils/currency";

//tarjeta de una publicacion

export default function ProductCard({ item, onPress }) {
    
    const offer = activeOffer(item);
    
    const hasStock = typeof item.stock === "number";
    
    const soldOut = hasStock && item.stock < 1;

    return (
    
        <Pressable onPress={onPress} style={styles.card} accessibilityRole="button" accessibilityLabel={item.name}>
        
            <View style={styles.image}>
        
                {item.images?.[0] ? <Image source={{ uri: item.images[0] }} style={styles.photo} resizeMode="cover" /> : <Text style={styles.noImage}>Sin imagen</Text>}
        
            </View>
        
            <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        
            {offer ? (
        
                <Text style={styles.offer}>
                
                    Oferta -{offer.percent}% <Text style={styles.old}>{formatCLP(item.price)}</Text>
                
                </Text>
            
            ) : null}
            
            {hasStock ? (
            
                <Text style={[styles.stock, { color: soldOut ? colors.error : colors.success }]}>{soldOut ? "Sin stock" : `Stock: ${item.stock}`}</Text>
            
            ) : null}
            
            <Text style={styles.price}>{item.variants?.length ? "Desde " : ""}{formatCLP(priceOf(item))}</Text>
        
        </Pressable>
    
    );

}

const styles = StyleSheet.create({

    card: { margin: 6, padding: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md },

    image: { aspectRatio: 1, borderRadius: radius.sm, backgroundColor: "#f0f0f0", alignItems: "center", justifyContent: "center", overflow: "hidden" },

    photo: { width: "100%", height: "100%" },

    noImage: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },

    name: { fontFamily: fonts.regular, fontSize: 13, color: colors.primary, marginTop: 8, minHeight: 34 },

    offer: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error },

    old: { fontFamily: fonts.regular, color: colors.muted, textDecorationLine: "line-through" },

    stock: { fontFamily: fonts.regular, fontSize: 12, marginTop: 2 },

    price: { fontFamily: fonts.semibold, fontSize: 15, color: colors.text, marginTop: 4 },

});