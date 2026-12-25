import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";

export default function LoadingState({ message = "Cargando..." }) {
    
    return (
    
        <View style={styles.box} accessibilityRole="progressbar">
        
            <ActivityIndicator size="large" color={colors.primary} />
        
            <Text style={styles.text}>{message}</Text>
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },

    text: { fontFamily: fonts.regular, color: colors.muted },

});