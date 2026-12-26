import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import BackButton from "../../components/BackButton";
import HeaderLogo from "../../components/HeaderLogo";
import NotificationsBell from "../../components/NotificationsBell";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { colors, fonts } from "../../theme/theme";

//pestañas del comprador para todos Panel y Admin solo aparecen segun los roles de la cuenta

export default function TabsLayout() {
    
    const { currentUser } = useAuth();
    
    const { items } = useCart();
    
    const cartCount = items.reduce((sum, it) => sum + it.quantity, 0);
    
    const roles = currentUser?.roles ?? ["comprador"];
    
    const isSeller = roles.includes("vendedor");
    
    const isAdmin = roles.includes("administrador");

    const icon = (name) => ({ color, size }) => <Ionicons name={name} size={size} color={color} />;

    return (
    
        <Tabs
    
            screenOptions={{
        
                headerStyle: { backgroundColor: colors.header },
        
                headerTitle: () => <HeaderLogo />,
        
                headerTitleAlign: "center",
        
                headerLeft: () => <BackButton />,
        
                headerRight: () => <NotificationsBell />,
        
                headerTitleStyle: { fontFamily: fonts.serif, color: colors.primary },
        
                backBehavior: "history",
        
                tabBarStyle: { backgroundColor: colors.header, borderTopColor: colors.border },
        
                tabBarActiveTintColor: colors.primary,
        
                tabBarInactiveTintColor: colors.muted,
        
                tabBarLabelStyle: { fontFamily: fonts.regular },
        
            }}
        
        >
        
            <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: icon("home-outline") }} />
        
            <Tabs.Screen name="explorar" options={{ title: "Explorar", tabBarIcon: icon("search-outline") }} />
        
            <Tabs.Screen name="carrito" options={{ title: "Carrito", tabBarIcon: icon("cart-outline"), tabBarBadge: cartCount > 0 ? cartCount : undefined }} />
        
            <Tabs.Screen name="cuenta" options={{ title: "Cuenta", tabBarIcon: icon("person-outline") }} />
        
            <Tabs.Screen name="panel" options={{ title: "Panel", tabBarIcon: icon("stats-chart-outline"), href: isSeller ? undefined : null }} />
        
            <Tabs.Screen name="admin" options={{ title: "Admin", tabBarIcon: icon("shield-checkmark-outline"), href: isAdmin ? undefined : null }} />
        
        </Tabs>
    
    );

}