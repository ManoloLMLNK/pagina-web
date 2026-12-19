import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable } from "react-native";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme/theme";
import { isInWishlist, toggleWishlist } from "../utils/wishlist";

//corazon de lista de deseos sin sesion pide iniciar sesion

export default function WishlistButton({ itemId, size = 26 }) {
    
    const { currentUser } = useAuth();
    
    const router = useRouter();
    
    const [liked, setLiked] = useState(false);

    useEffect(() => {
    
        setLiked(currentUser ? isInWishlist(currentUser.rut, itemId) : false);
    
    }, [currentUser, itemId]);

    const press = () => {
    
        if (!currentUser) {
    
            Alert.alert("Inicia sesión", "Para guardar favoritos necesitas una cuenta.", [
    
                { text: "Cancelar", style: "cancel" },
    
                { text: "Iniciar sesión", onPress: () => router.push("/login") },
    
            ]);
    
            return;
    
        }
    
        setLiked(toggleWishlist(currentUser.rut, itemId).includes(itemId));
    
    };

    return (
    
        <Pressable onPress={press} hitSlop={10} accessibilityRole="button" accessibilityLabel={liked ? "Quitar de la lista de deseos" : "Agregar a la lista de deseos"}>
        
            <Ionicons name={liked ? "heart" : "heart-outline"} size={size} color={liked ? colors.error : colors.muted} />
        
        </Pressable>
    
    );

}