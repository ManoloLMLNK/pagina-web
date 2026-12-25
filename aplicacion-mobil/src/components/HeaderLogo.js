import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts } from "../theme/theme";

//logo nombre en el encabezado al tocarlo vuelve al inicio

export default function HeaderLogo() {

    const router = useRouter();

    return (

        <Pressable

            onPress={() => router.navigate("/(tabs)")}
            accessibilityRole="button"
            accessibilityLabel="Ir al inicio de CompraYa"
            hitSlop={8}
            style={styles.box}
    
        >
        
            <Image source={require("../../assets/logo.png")} style={styles.logo} resizeMode="contain" />
        
            <Text style={styles.name}>CompraYa</Text>
        
        </Pressable>
    
    );

}

const styles = StyleSheet.create({

    box: { flexDirection: "row", alignItems: "center", gap: 8 },

    logo: { width: 30, height: 30 },

    name: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

});