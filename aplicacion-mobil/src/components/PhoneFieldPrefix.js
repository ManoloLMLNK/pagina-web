import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import { PHONE_PREFIX } from "../utils/phone";

//recuadro fijo a la izquierda del telefono pais y prefijo

export default function PhoneFieldPrefix() {
    
    return (
    
        <View style={styles.box} accessibilityLabel={`Chile, prefijo ${PHONE_PREFIX}`}>
        
            <Text style={styles.text}>CL {PHONE_PREFIX}</Text>
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    box: { height: 44, paddingHorizontal: 12, justifyContent: "center", backgroundColor: colors.soft, borderRightWidth: 1, borderRightColor: colors.border, borderTopLeftRadius: 8, borderBottomLeftRadius: 8 },

    text: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

});