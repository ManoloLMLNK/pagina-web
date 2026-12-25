import { Stack, useLocalSearchParams } from "expo-router";
import { Text } from "react-native";
import CatalogView from "../../components/CatalogView";
import { TIPOS } from "../../data/catalog";
import { stackHeader } from "../../lib/headerOptions";

//pa esa cosa de ir entre cosas catalogo productos tecnologia audio musica, productos tecnologia audio musica

export default function Catalogo() {

    const { ruta } = useLocalSearchParams();

    const parts = (Array.isArray(ruta) ? ruta : [ruta]).filter(Boolean).map(String);

    const [tipo, ...path] = parts;

    return (

        <>
        
            <Stack.Screen options={stackHeader} />
        
            {TIPOS[tipo] ? <CatalogView tipo={tipo} path={path} /> : <Text style={{ padding: 16 }}>No se encontró el catálogo.</Text>}
        
        </>
    
    );

}