import { Image, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";

//logo nombre de la marca

export default function Brand({ subtitle }) {
    
    return (
    
        <View style={styles.box}>
        
            <Image source={require("../../assets/logo.png")} style={styles.logo} resizeMode="contain" />
        
            <Text style={styles.name}>CompraYa</Text>
        
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { alignItems: "center", marginBottom: 20 },

    logo: { width: 72, height: 72, marginBottom: 8 },

    name: { fontFamily: fonts.serif, fontSize: 28, color: colors.primary },

    subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, marginTop: 4, textAlign: "center" },

});