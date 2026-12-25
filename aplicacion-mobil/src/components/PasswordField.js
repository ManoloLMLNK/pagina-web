import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable } from "react-native";
import { colors } from "../theme/theme";
import TextField from "./TextField";

//campo de contraseña cn ojito para verla y ocultarla

export default function PasswordField(props) {
    
    const [visible, setVisible] = useState(false);
    
    return (
        
        <TextField
        
            autoCapitalize="none"
            
            autoCorrect={false}
            
            {...props}
            
            secureTextEntry={!visible}
            
            right={
            
                <Pressable
            
                    onPress={() => setVisible((v) => !v)}
                    accessibilityLabel={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
                    hitSlop={8}
                    style={{ paddingHorizontal: 12 }}
                
                >
                
                    <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={20} color={colors.muted} />
                
                </Pressable>
            
            }
        
        />
    
    );

}