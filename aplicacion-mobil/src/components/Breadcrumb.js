import { Fragment } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../theme/theme";

//ruta de navegacion Productos Tecnología Audio

export default function Breadcrumb({ segments }) {
    
    return (
    
        <View style={styles.row} accessibilityLabel="Ruta de navegación">
        
            {segments.map((seg, i) => {
        
                const last = i === segments.length - 1;
                
                return (
                
                    <Fragment key={`${seg.label}-${i}`}>
                    
                        {last ? (
                    
                            <Text style={styles.current}>{seg.label}</Text>
                        
                        ) : (
                        
                            <Pressable onPress={seg.onPress} hitSlop={6}><Text style={styles.link}>{seg.label}</Text></Pressable>
                        
                        )}
                        
                        {!last ? <Text style={styles.sep}>›</Text> : null}
                    
                    </Fragment>
                
                );
            
            })}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    row: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", gap: 6, paddingHorizontal: 12, paddingVertical: 10 },

    link: { fontFamily: fonts.serif, fontSize: 18, color: colors.primary, textDecorationLine: "underline" },

    current: { fontFamily: fonts.serif, fontSize: 18, color: colors.primary },

    sep: { fontFamily: fonts.serif, fontSize: 18, color: colors.muted },

});