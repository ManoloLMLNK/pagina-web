import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { RefreshControl, ScrollView, StyleSheet, Text } from "react-native";
import ItemGrid from "../components/ItemGrid";
import SearchBar from "../components/SearchBar";
import { TIPOS, getItems } from "../data/catalog";
import { stackHeader } from "../lib/headerOptions";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts } from "../theme/theme";

//resultados de buscar productos y servicios por separado

export default function Buscar() {

    const { q } = useLocalSearchParams();

    const router = useRouter();

    const refresh = useFocusRefresh();

    const query = String(q ?? "").trim();

    const productos = query ? getItems({ tipo: "productos", search: query }) : [];

    const servicios = query ? getItems({ tipo: "servicios", search: query }) : [];

    return (

        <>
        
            <Stack.Screen options={stackHeader} />
        
            <ScrollView
        
                style={{ backgroundColor: colors.background }}
                contentContainerStyle={{ paddingBottom: 32 }}
                keyboardShouldPersistTaps="handled"
                refreshControl={<RefreshControl refreshing={false} onRefresh={refresh} />}
            
            >
            
                <SearchBar key={query} initialValue={query} onSubmit={(text) => text && router.setParams({ q: text })} />
            
                <Text style={styles.title}>{query ? `Resultados para “${query}”` : "Buscar"}</Text>
            
                {!query ? <Text style={styles.empty}>Escribe en el buscador lo que necesitas.</Text> : null}
            
                {query && productos.length + servicios.length === 0 ? (
            
                    <Text style={styles.empty}>No se encontraron resultados para “{query}”. Prueba con otra palabra.</Text>
                
                ) : null}
                
                {productos.length > 0 ? (
                
                    <>
                    
                        <Text style={styles.sub}>{TIPOS.productos.label} ({productos.length})</Text>
                    
                        <ItemGrid items={productos} />
                    
                    </>
                
                ) : null}
                
                {servicios.length > 0 ? (
                
                    <>
                    
                        <Text style={styles.sub}>{TIPOS.servicios.label} ({servicios.length})</Text>
                    
                        <ItemGrid items={servicios} />
                    
                    </>
                
                ) : null}
            
            </ScrollView>
        
        </>
    
    );

}

const styles = StyleSheet.create({

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, margin: 12 },

    sub: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary, marginHorizontal: 12, marginTop: 8 },

    empty: { fontFamily: fonts.regular, color: colors.muted, padding: 16 },

});