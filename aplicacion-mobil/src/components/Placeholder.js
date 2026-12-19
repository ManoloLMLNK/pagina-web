import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";

//pantalla provisoria se reemplaza en proximas acttus

export default function Placeholder({ title, tanda, children }) {
    
    return (
        
        <View style={styles.box}>
        
            <Text style={styles.title}>{title}</Text>
        
            <Text style={styles.text}>Esta pantalla se construye en la tanda {tanda}.</Text>
        
            {children}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { flex: 1, padding: 20, backgroundColor: colors.background, gap: 8 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    text: { fontFamily: fonts.regular, color: colors.muted },

});