import { Link, Stack } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import AddressListField from "../components/AddressListField";
import Brand from "../components/Brand";
import Button from "../components/Button";
import FormScreen from "../components/FormScreen";
import MultiTextField from "../components/MultiTextField";
import PasswordField from "../components/PasswordField";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { colors, fonts } from "../theme/theme";
import { addressToString, createAddress, filledAddresses } from "../utils/addresses";
import { createEntries, filledValues } from "../utils/entries";
import { validateRegister } from "../utils/registerValidation";
import { formatRut } from "../utils/rut";
import { sanitizeName, sanitizePhone } from "../utils/text";
import { formatDateInput } from "../utils/validators";

const EMPTY = { rut: "", fullName: "", email: "", birthDate: "", password: "", confirmPassword: "" };

export default function Registro() {
    
    const { register } = useAuth();
    
    const [values, setValues] = useState(EMPTY);
    
    const [phones, setPhones] = useState(() => createEntries());
    
    const [addresses, setAddresses] = useState(() => [createAddress()]);
    
    const [errors, setErrors] = useState({});
    
    const [formError, setFormError] = useState("");

    const set = (field, value) => setValues((v) => ({ ...v, [field]: value }));

    const submit = () => {
    
        setFormError("");
    
        const { errors: found, hasErrors } = validateRegister(values, phones, addresses);
    
        setErrors(found);
    
        if (hasErrors) {
    
            setFormError("Revisa los campos marcados en rojo.");
    
            return;
    
        }

        const result = register({
            
            rut: values.rut,
            fullName: values.fullName.trim().replace(/\s+/g, " "),
            email: values.email.trim(),
            birthDate: values.birthDate,
            phones: filledValues(phones),
            addresses: filledAddresses(addresses).map(addressToString),
            password: values.password,
        
        });

        if (result.ok) return; //lleva a la persona a su inicio

        //el error viene de una sola casilla
        
        if (result.field === "phones") {
            
            const entry = phones.find((p) => p.value.trim() === result.value);
            
            setErrors({ phones: entry ? { [entry.id]: result.error } : {} });
        
        } else if (result.field) {
        
            setErrors({ [result.field]: result.error });
        
        }
        
        setFormError(result.error);
    
    };

    return (
        
        <FormScreen>
        
            <Stack.Screen options={{ title: "Crear cuenta" }} />
        
            <Brand subtitle="Crea tu cuenta para comprar y vender" />

            <TextField
        
                label="RUT"
                value={values.rut}
                error={errors.rut}
                placeholder="12.345.678-9"
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={12}
                onChangeText={(t) => set("rut", formatRut(t))}
            
            />
            
            <TextField
                
                label="Nombre completo"
                value={values.fullName}
                error={errors.fullName}
                placeholder="Nombre y apellido"
                autoCapitalize="words"
                maxLength={80}
                onChangeText={(t) => set("fullName", sanitizeName(t))}
            
            />
            
            <TextField
                
                label="Correo electrónico"
                value={values.email}
                error={errors.email}
                placeholder="correo@ejemplo.cl"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onChangeText={(t) => set("email", t)}
            
            />
            
            <TextField
            
                label="Fecha de nacimiento"
                value={values.birthDate}
                error={errors.birthDate}
                placeholder="DD/MM/AAAA"
                keyboardType="number-pad"
                maxLength={10}
                onChangeText={(t) => set("birthDate", formatDateInput(t))}
            
            />

            <MultiTextField
                
                label="Teléfonos"
                entries={phones}
                onChange={setPhones}
                errors={errors.phones}
                addLabel="Agregar otro teléfono"
                placeholder="+56912345678"
                keyboardType="phone-pad"
                sanitize={sanitizePhone}
            
            />

            <AddressListField addresses={addresses} onChange={setAddresses} errors={errors.addresses} />

            <PasswordField
                
                label="Contraseña"
                value={values.password}
                error={errors.password}
                placeholder="Mínimo 8 caracteres"
                onChangeText={(t) => set("password", t)}
            
            />
            
            <PasswordField
                
                label="Repite la contraseña"
                value={values.confirmPassword}
                error={errors.confirmPassword}
                placeholder="Repite la contraseña"
                onChangeText={(t) => set("confirmPassword", t)}
                onSubmitEditing={submit}
            
            />

            {formError ? <Text style={styles.formError} accessibilityRole="alert">{formError}</Text> : null}

            <Button title="Crear cuenta" onPress={submit} />

            <View style={styles.footer}>
            
                <Text style={styles.footerText}>¿Ya tienes cuenta?</Text>
            
                <Link href="/login" asChild>
            
                    <Pressable hitSlop={8}><Text style={styles.link}>Inicia sesión</Text></Pressable>
            
                </Link>
            
            </View>
        
        </FormScreen>
    
    );

}

const styles = StyleSheet.create({

    formError: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginBottom: 12, textAlign: "center" },

    footer: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 20 },

    footerText: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted },

    link: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

});