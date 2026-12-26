import { Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme/theme";

//flecha para volver atras solo aparece si hay una pantalla anterior, pedido por el profe
//aun falta añadir lo del prefijo de los numeros osea el +569

export default function BackButton() {
    
    const router = useRouter();
    
    if (!router.canGoBack()) return null;
    
    return (
    
        <Pressable
    
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            hitSlop={10}
            style={{ paddingHorizontal: 14 }}
        
        >
        
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
        
        </Pressable>
    
    );

}