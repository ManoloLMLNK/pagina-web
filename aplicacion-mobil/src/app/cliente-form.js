import { Stack, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import Button from "../components/Button";
import FormScreen from "../components/FormScreen";
import SelectField from "../components/SelectField";
import TextField from "../components/TextField";
import { findContactConflict, useAuth } from "../context/AuthContext";
import { REGIONES, getComunas } from "../data/chile";
import { stackHeader } from "../lib/headerOptions";
import { useStoredList } from "../lib/useStoredList";
import { colors, fonts } from "../theme/theme";
import { birthDateError } from "../utils/age";
import { formatRut, isSuspiciousRut, isValidRut } from "../utils/rut";
import { sanitizeName, sanitizePhone } from "../utils/text";
import { formatDateInput, isValidEmail, isValidPhone } from "../utils/validators";

const REQUIRED = "Campo obligatorio.";

const REGION_OPTIONS = REGIONES.map((r) => ({ value: r.id, label: r.nombre }));

const EMPTY = { nombre: "", rut: "", fechaNacimiento: "", telefono: "", correo: "", regionId: "", comuna: "", direccion: "" };

function validate(v) {

    const err = {};

    if (!v.nombre.trim()) err.nombre = REQUIRED;

    else if (v.nombre.trim().split(/\s+/).length < 2) err.nombre = "Ingrese nombre y apellido.";

    if (!v.rut) err.rut = REQUIRED;

    else if (!isValidRut(v.rut)) err.rut = "Ingrese un RUT válido.";

    else if (isSuspiciousRut(v.rut)) err.rut = "Ingrese un RUT real, no uno de ejemplo.";

    const birth = birthDateError(v.fechaNacimiento);

    if (birth) err.fechaNacimiento = birth;

    if (!v.telefono) err.telefono = REQUIRED;

    else if (!isValidPhone(v.telefono)) err.telefono = "Ingrese un teléfono válido.";

    if (v.correo.trim() && !isValidEmail(v.correo)) err.correo = "Ingrese un correo válido.";

    if (!v.regionId) err.regionId = REQUIRED;

    if (!v.comuna) err.comuna = REQUIRED;

    if (!v.direccion.trim()) err.direccion = REQUIRED;

    else if (v.direccion.trim().length < 5) err.direccion = "Ingrese calle y número.";

    return err;

}

//agrega un cliente a la lista

export default function ClienteForm() {
    
    const router = useRouter();
    
    const { users } = useAuth();
    
    const { items: clientes, addItem } = useStoredList("compraya_clientes");
    
    const [values, setValues] = useState(EMPTY);
    
    const [errors, setErrors] = useState({});

    const set = (field, clean) => (text) => {
    
        setValues((p) => ({ ...p, [field]: clean ? clean(text) : text }));
    
        setErrors((p) => ({ ...p, [field]: undefined }));
    
    };

    const save = () => {
    
        const err = validate(values);
    
        if (Object.keys(err).length > 0) return setErrors(err);
    
        if (clientes.some((c) => c.rut === values.rut)) return setErrors({ rut: "Ya existe un cliente con ese RUT." });

        const known = [...users, ...clientes.map((c) => ({ rut: c.rut, email: c.correo, phones: c.telefono ? [c.telefono] : [] }))];
    
        const conflict = findContactConflict(known, { rut: values.rut, email: values.correo, phones: values.telefono ? [values.telefono] : [] });
    
        if (conflict) return setErrors({ [conflict.field === "phones" ? "telefono" : "correo"]: conflict.error });

        addItem({
    
            nombre: values.nombre.trim(), rut: values.rut, fechaNacimiento: values.fechaNacimiento, telefono: values.telefono,
    
            correo: values.correo.trim(), region: REGIONES.find((r) => r.id === values.regionId).nombre, comuna: values.comuna,
    
            direccion: values.direccion.trim(),
    
        });
    
        router.back();
    
    };

    return (
    
        <FormScreen>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={{ fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 12 }}>Nuevo cliente</Text>
        
            <TextField label="Nombre *" value={values.nombre} onChangeText={set("nombre", sanitizeName)} error={errors.nombre} placeholder="Ej: Juan Carlos Pérez" />
        
            <TextField label="RUT *" value={values.rut} onChangeText={set("rut", formatRut)} error={errors.rut} autoCapitalize="characters" placeholder="Ej: 15.553.459-7" />
        
            <TextField label="Fecha de nacimiento *" value={values.fechaNacimiento} onChangeText={set("fechaNacimiento", formatDateInput)} error={errors.fechaNacimiento} keyboardType="number-pad" placeholder="DD/MM/AAAA" />
        
            <TextField label="Teléfono *" value={values.telefono} onChangeText={set("telefono", sanitizePhone)} error={errors.telefono} keyboardType="phone-pad" placeholder="Ej: +56994738390" />
        
            <TextField label="Correo electrónico" value={values.correo} onChangeText={set("correo")} error={errors.correo} keyboardType="email-address" autoCapitalize="none" />
        
            <SelectField label="Región *" value={values.regionId} options={REGION_OPTIONS} error={errors.regionId}
        
                onChange={(regionId) => { setValues((p) => ({ ...p, regionId, comuna: "" })); setErrors((p) => ({ ...p, regionId: undefined, comuna: undefined })); }} />
            
            <SelectField label="Comuna *" value={values.comuna} options={getComunas(values.regionId).map((c) => ({ value: c, label: c }))}
            
                error={errors.comuna} disabled={!values.regionId} placeholder={values.regionId ? "Seleccionar" : "Primero elige la región"}
                
                onChange={(comuna) => { setValues((p) => ({ ...p, comuna })); setErrors((p) => ({ ...p, comuna: undefined })); }} />
            
            <TextField label="Dirección de despacho *" value={values.direccion} onChangeText={set("direccion")} error={errors.direccion} placeholder="Ej: Av. Francia 12" />
            
            <Button title="Guardar cliente" onPress={save} style={{ marginTop: 8 }} />
        
        </FormScreen>
    
    );

}