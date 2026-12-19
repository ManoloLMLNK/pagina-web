import { useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, fonts, radius } from "../theme/theme";

//foto grande cn miniaturas para cambiar de imagen

export default function Gallery({ images = [], name }) {
    
    const [selected, setSelected] = useState(0);
    
    const current = images[selected] ?? images[0];

    return (
    
        <View>
        
            <View style={styles.main}>
        
                {current ? <Image source={{ uri: current }} style={styles.photo} resizeMode="contain" accessibilityLabel={name} /> : <Text style={styles.none}>Sin imagen</Text>}
        
            </View>
        
            {images.length > 1 ? (
        
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
                
                    {images.map((src, i) => (
                
                        <Pressable key={i} onPress={() => setSelected(i)} accessibilityLabel={`Ver imagen ${i + 1}`} style={[styles.thumb, i === selected && styles.thumbOn]}>
                        
                            <Image source={{ uri: src }} style={styles.photo} resizeMode="contain" />
                        
                        </Pressable>
                    
                    ))}
                
                </ScrollView>
            
            ) : null}
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    main: { aspectRatio: 4 / 3, alignItems: "center", justifyContent: "center", overflow: "hidden", borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface },

    photo: { width: "100%", height: "100%" },

    none: { fontFamily: fonts.regular, color: colors.muted },

    thumbs: { gap: 10, paddingVertical: 10 },

    thumb: { width: 76, height: 58, padding: 3, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.surface },

    thumbOn: { borderColor: colors.primary, borderWidth: 2 },

});