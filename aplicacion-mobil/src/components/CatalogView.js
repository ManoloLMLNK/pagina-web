import { useRouter } from "expo-router";
import { useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text } from "react-native";
import { TIPOS, findPath, getCategories, getItems } from "../data/catalog";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts } from "../theme/theme";
import Breadcrumb from "./Breadcrumb";
import CategoryRow from "./CategoryRow";
import CategoryShelves from "./CategoryShelves";
import ItemGrid from "./ItemGrid";
import SearchBar from "./SearchBar";

//catalogo de productos o servicios en cualquier nivel de categoria

export default function CatalogView({ tipo, path = [], showBreadcrumb = true }) {

    "use no memo";
    
    const router = useRouter();
    
    const refresh = useFocusRefresh();
    
    const [search, setSearch] = useState("");

    const trail = findPath(tipo, path);
    
    if (!trail) return <Text style={styles.empty}>Esa categoría ya no existe.</Text>;

    const current = trail[trail.length - 1];
    
    const label = TIPOS[tipo].label;
    
    const tiles = current ? current.subcategories : getCategories(tipo);
    
    const items = getItems({ tipo, path, search });

    const goTo = (ids) => router.push(`/catalogo/${[tipo, ...ids].join("/")}`);

    const segments = [
    
        { label, onPress: () => goTo([]) },
    
        ...trail.map((node, i) => ({ label: node.label, onPress: () => goTo(path.slice(0, i + 1)) })),
    
    ];

    return (
    
        <ScrollView
    
            style={{ backgroundColor: colors.background }}
            contentContainerStyle={{ paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
            refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
        
        >
        
            <SearchBar placeholder={`Buscar ${label.toLowerCase()}`} onChangeText={setSearch} onSubmit={setSearch} />
        
            {showBreadcrumb ? <Breadcrumb segments={segments} /> : null}
        
            {tiles.length > 0 && !search ? <CategoryRow categories={tiles} onSelect={(cat) => goTo([...path, cat.id])} /> : null}
        
            {path.length === 0 && !search ? (
        
                <CategoryShelves tipo={tipo} />
            
            ) : (
            
                <ItemGrid items={items} emptyMessage={search ? "No se encontraron resultados." : "Todavía no hay publicaciones aquí."} />
            
            )}
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({ empty: { fontFamily: fonts.regular, color: colors.muted, padding: 16 } });