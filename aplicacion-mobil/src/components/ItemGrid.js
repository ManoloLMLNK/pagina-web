import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import ProductCard from "./ProductCard";

//cuadricula de 2 columnas cn publicaciones se usa dentro de una pantalla cn scroll

export default function ItemGrid({ items, emptyMessage = "No se encontraron resultados." }) {

    const router = useRouter();

    if (items.length === 0) return <Text style={styles.empty}>{emptyMessage}</Text>;

    return (
    
        <View style={styles.grid}>
        
            {items.map((item) => (
        
                <View key={item.id} style={styles.cell}>
                
                    <ProductCard item={item} onPress={() => router.push(`/item/${item.id}`)} />
                
                </View>
            
            ))}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 4 },

    cell: { width: "50%" },

    empty: { fontFamily: fonts.regular, color: colors.muted, padding: 16 },

});