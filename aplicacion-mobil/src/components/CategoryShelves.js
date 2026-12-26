import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { getCategories, getItems } from "../data/catalog";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts } from "../theme/theme";
import ProductCard from "./ProductCard";

const LIMIT = 10;

//una fila deslizable de publicaciones por cada categoria principal

export default function CategoryShelves({ tipo, emptyMessage = "Todavía no hay publicaciones." }) {
    
    "use no memo";
    
    const router = useRouter();
    
    //se vuelve a dibujar apenas cambia algo guardado

    useFocusRefresh();

    const shelves = getCategories(tipo)
        
        .map((cat) => ({ cat, items: getItems({ tipo, path: [cat.id] }) }))
        
        .filter((s) => s.items.length > 0);

    if (shelves.length === 0) return <Text style={styles.empty}>{emptyMessage}</Text>;

    return (
        
        <View>
        
            {shelves.map(({ cat, items }) => (
        
                <View key={cat.id}>
                
                    <View style={styles.header}>
                
                        <Text style={styles.title}>{cat.label}</Text>
                
                        <Pressable onPress={() => router.push(`/catalogo/${tipo}/${cat.id}`)} hitSlop={8}>
                
                            <Text style={styles.more}>Ver más</Text>
                
                        </Pressable>
                
                    </View>
                
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 6 }}>
                
                        {items.slice(0, LIMIT).map((item) => (
                
                            <View key={item.id} style={{ width: 168 }}>
                            
                                <ProductCard item={item} onPress={() => router.push(`/item/${item.id}`)} />
                            
                            </View>
                        
                        ))}
                    
                    </ScrollView>
                
                </View>
            
            ))}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    header: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", paddingHorizontal: 12, marginTop: 14, marginBottom: 2 },

    title: { fontFamily: fonts.serif, fontSize: 18, color: colors.primary },

    more: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    empty: { fontFamily: fonts.regular, color: colors.muted, padding: 16 },

});