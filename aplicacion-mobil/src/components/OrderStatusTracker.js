import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";
import { ORDER_STATES } from "../utils/orders";

//muestra los 4 estados del pedido y marca hasta donde va

export default function OrderStatusTracker({ estado }) {

    const current = ORDER_STATES.indexOf(estado);

    return (

        <View style={styles.row} accessibilityLabel={`Estado del pedido: ${estado}`}>
        
            {ORDER_STATES.map((state, index) => {
        
                const reached = index <= current;
                
                return (
                
                    <Text key={state} style={[styles.pill, reached && styles.pillOn, index === current && { fontFamily: fonts.semibold }]}>
                    
                        {state}
                    
                    </Text>
                
                );
            
            })}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    row: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginVertical: 6 },

    pill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: "hidden", fontFamily: fonts.regular, fontSize: 12, backgroundColor: colors.border, color: colors.muted },

    pillOn: { backgroundColor: colors.primary, color: "#fff" },

});