import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text } from "react-native";
import AddressListField from "../components/AddressListField";
import Button from "../components/Button";
import FormScreen from "../components/FormScreen";
import MultiTextField from "../components/MultiTextField";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { colors, fonts } from "../theme/theme";
import { addressToString, createAddress, filledAddresses, stringToAddress, validateAddresses } from "../utils/addresses";
import { getAge } from "../utils/age";
import { createEntries, filledValues } from "../utils/entries";
import { homePathFor } from "../utils/homePath";
import { validateProfile } from "../utils/profileValidation";
import { sanitizeName, sanitizePhone } from "../utils/text";
import { formatDateInput } from "../utils/validators";

const withOne = (list) => (list.length > 0 ? list : [""]);

//aqui la persona modifica sus propios datos

export default function Configuracion() {
    
    const { currentUser, updateProfile } = useAuth();
    
    const router = useRouter();
    
    const { faltaFecha } = useLocalSearchParams();
    
    const mustCompleteBirthDate = faltaFecha === "1";

    const [values, setValues] = useState({ fullName: currentUser?.fullName ?? "", email: currentUser?.email ?? "", birthDate: "" });
    
    const [phones, setPhones] = useState(() => createEntries(withOne(currentUser?.phones ?? (currentUser?.phone ? [currentUser.phone] : []))));
    
    const [addresses, setAddresses] = useState(() => {
    
        const saved = (currentUser?.addresses ?? []).map(stringToAddress);
    
        return saved.length > 0 ? saved : [createAddress()];
    
    });
    
    const [errors, setErrors] = useState({});
    
    const [saved, setSaved] = useState(false);

    if (!currentUser) return null;

    const hasBirthDate = Boolean(currentUser.birthDate);
    
    //los compradores deben tener al menos una direccion de despacho
    
    const addressRequired = (currentUser.roles ?? [currentUser.role]).includes("comprador");

    const set = (field, value) => {
    
        setValues((p) => ({ ...p, [field]: value }));
    
        setErrors((p) => ({ ...p, [field]: undefined }));
    
        setSaved(false);
    
    };

    //el AuthContext avisa cual campo choca
    
    const showSaveError = (result) => {
        
        if (result.field === "phones") {
        
            const entry = phones.find((p) => p.value.trim() === String(result.value).trim());
        
            setErrors({ phones: { [(entry ?? phones[0]).id]: result.error } });
        
            return;
        
        }
        
        setErrors({ [result.field ?? "email"]: result.error });
    
    };

    const submit = () => {
    
        const birth = hasBirthDate ? currentUser.birthDate : values.birthDate;
    
        const found = validateProfile({ fullName: values.fullName, email: values.email, birthDate: birth, phones });
    
        const addressErrors = validateAddresses(addresses, { required: addressRequired });
    
        if (Object.keys(addressErrors).length > 0) found.addresses = addressErrors;

        if (Object.keys(found).length > 0) {
    
            setErrors(found);
    
            return;
    
        }

        const result = updateProfile(currentUser.rut, {
    
            fullName: values.fullName.trim().replace(/\s+/g, " "),
    
            email: values.email.trim(),
    
            phones: filledValues(phones),
    
            addresses: filledAddresses(addresses).map(addressToString),
    
            ...(hasBirthDate ? {} : { birthDate: values.birthDate }),
    
        });

        if (!result.ok) return showSaveError(result);

        //si venia obligado a completar la fecha sigue a su pantalla de inicio
    
        if (mustCompleteBirthDate) {
            
            router.replace(homePathFor(currentUser));
            
            return;
        
        }
        
        setSaved(true);
    
    };

    return (
    
        <FormScreen>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>Configuración</Text>

            {mustCompleteBirthDate ? (
        
                <Text style={styles.warning} accessibilityRole="alert">
                
                    Para seguir usando CompraYa debes completar tu fecha de nacimiento (solo pueden usar la plataforma personas mayores de 18 años).
                
                </Text>
            
            ) : null}

            <Text style={styles.fixed}><Text style={styles.bold}>RUT: </Text>{currentUser.rut}</Text>

            {hasBirthDate ? (
            
                <Text style={styles.fixed}><Text style={styles.bold}>Fecha de nacimiento: </Text>{currentUser.birthDate} ({getAge(currentUser.birthDate)} años)</Text>
            
            ) : (
            
                <TextField
            
                    label="Fecha de nacimiento"
                    value={values.birthDate}
                    error={errors.birthDate}
                    placeholder="DD/MM/AAAA"
                    keyboardType="number-pad"
                    maxLength={10}
                    onChangeText={(t) => set("birthDate", formatDateInput(t))}
                
                />
            
            )}

            <TextField
            
                label="Nombre completo"
                value={values.fullName}
                error={errors.fullName}
                autoCapitalize="words"
                maxLength={80}
                onChangeText={(t) => set("fullName", sanitizeName(t))}
            
            />
            
            <TextField
            
                label="Correo electrónico"
                value={values.email}
                error={errors.email}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                onChangeText={(t) => set("email", t)}
            
            />

            <MultiTextField
            
                label="Teléfonos"
                entries={phones}
                onChange={(next) => { setPhones(next); setErrors((p) => ({ ...p, phones: undefined })); setSaved(false); }}
                errors={errors.phones}
                addLabel="Agregar otro teléfono"
                placeholder="+56912345678"
                keyboardType="phone-pad"
                sanitize={sanitizePhone}
            
            />

            <AddressListField
            
                addresses={addresses}
                onChange={(next) => { setAddresses(next); setErrors((p) => ({ ...p, addresses: undefined })); setSaved(false); }}
                errors={errors.addresses}
            
            />

            <Button title="Guardar cambios" onPress={submit} />
            
            {saved ? <Text style={styles.ok} accessibilityRole="alert">Tus datos se actualizaron correctamente.</Text> : null}
        
        </FormScreen>
    
    );

}

const styles = StyleSheet.create({

    title: { fontFamily: fonts.serif, fontSize: 22, color: colors.primary, marginBottom: 12 },

    warning: { fontFamily: fonts.regular, fontSize: 13, color: colors.warning, marginBottom: 12 },

    fixed: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, marginBottom: 10 },

    bold: { fontFamily: fonts.semibold },

    ok: { fontFamily: fonts.regular, fontSize: 14, color: colors.success, marginTop: 12, textAlign: "center" },

});