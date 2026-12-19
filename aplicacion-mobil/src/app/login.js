import { Link, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Brand from "../components/Brand";
import Button from "../components/Button";
import FormScreen from "../components/FormScreen";
import PasswordField from "../components/PasswordField";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { colors, fonts } from "../theme/theme";
import { formatRut, isValidRut } from "../utils/rut";

export default function Login() {
    
    const { login } = useAuth();
    
    const [rut, setRut] = useState("");
    
    const [password, setPassword] = useState("");
    
    const [errors, setErrors] = useState({});
    
    const [formError, setFormError] = useState("");

    const submit = () => {
    
        const next = {};
    
        if (!rut.trim()) next.rut = "Campo obligatorio.";
    
        else if (!isValidRut(rut)) next.rut = "RUT no válido.";
    
        if (!password) next.password = "Campo obligatorio.";
    
        setErrors(next);
    
        setFormError("");
    
        if (Object.keys(next).length > 0) return;

        const result = login(rut, password);
    
        if (!result.ok) setFormError(result.error);

    };

    return (
        
        <FormScreen>
        
            <Stack.Screen options={{ title: "Iniciar sesión" }} />
        
            <Brand subtitle="Ingresa para comprar y vender" />

            <TextField
                
                label="RUT"
                value={rut}
                error={errors.rut}
                placeholder="12.345.678-9"
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={12}
                onChangeText={(t) => setRut(formatRut(t))}
            
            />
            
            <PasswordField
                
                label="Contraseña"
                value={password}
                error={errors.password}
                placeholder="Tu contraseña"
                onChangeText={setPassword}
                onSubmitEditing={submit}
            
            />

            {formError ? <Text style={styles.formError} accessibilityRole="alert">{formError}</Text> : null}

            <Button title="Ingresar" onPress={submit} />

            <View style={styles.footer}>
                
                <Text style={styles.footerText}>¿No tienes cuenta?</Text>
                
                <Link href="/registro" asChild>
                
                    <Pressable hitSlop={8}><Text style={styles.link}>Regístrate</Text></Pressable>
                
                </Link>
            
            </View>
            
            <Link href="/(tabs)" asChild>
            
                <Pressable style={styles.skip} hitSlop={8}><Text style={styles.footerText}>Seguir sin iniciar sesión</Text></Pressable>
            
            </Link>
        
        </FormScreen>
    
    );

}

const styles = StyleSheet.create({

    formError: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginBottom: 12, textAlign: "center" },

    footer: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 20 },

    footerText: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },

    link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

    skip: { alignItems: "center", marginTop: 16 },

});