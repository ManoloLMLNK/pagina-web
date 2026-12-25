import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import Button from "./Button";

export default function ErrorState({ message = "Algo salió mal.", onRetry }) {
    
    return (
    
        <View style={styles.box}>
        
            <Text style={styles.text} accessibilityRole="alert">{message}</Text>
        
            {onRetry ? <Button title="Reintentar" onPress={onRetry} /> : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },

    text: { fontFamily: fonts.regular, color: colors.error, textAlign: "center" },

});