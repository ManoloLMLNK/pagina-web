import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import Button from "../components/Button";
import FormScreen from "../components/FormScreen";
import SelectField from "../components/SelectField";
import TextField from "../components/TextField";
import { REGIONES, getComunas } from "../data/chile";
import { stackHeader } from "../lib/headerOptions";
import { useStoredList } from "../lib/useStoredList";
import { colors, fonts } from "../theme/theme";
import { formatRut, isSuspiciousRut, isValidRut } from "../utils/rut";
import { sanitizeName, sanitizePhone } from "../utils/text";
import { isValidEmail, isValidPhone, isValidWebsite } from "../utils/validators";

const REQUIRED = "Campo obligatorio.";

const REGION_OPTIONS = REGIONES.map((r) => ({ value: r.id, label: r.nombre }));

const TIPO_OPTIONS = ["Productos", "Servicios", "Productos y servicios"].map((t) => ({ value: t, label: t }));

const EMPTY = {

    nombre: "", rut: "", paginaWeb: "", telefono: "", correo: "", direccion: "", regionId: "", comuna: "", tipoBien: "",

    emprendedorNombre: "", emprendedorRut: "", emprendedorDireccion: "", emprendedorCargo: "", emprendedorTelefono: "", emprendedorCorreo: "",

};

function toValues(e) {

    if (!e) return EMPTY;

    return {

        nombre: e.nombre ?? "", rut: e.rut ?? "", paginaWeb: e.paginaWeb ?? "", telefono: e.telefono ?? "", correo: e.correo ?? "",

        direccion: e.direccion ?? "", regionId: REGIONES.find((r) => r.nombre === e.region)?.id ?? "", comuna: e.comuna ?? "", tipoBien: e.tipoBien ?? "",

        emprendedorNombre: e.emprendedor?.nombre ?? "", emprendedorRut: e.emprendedor?.rut ?? "", emprendedorDireccion: e.emprendedor?.direccion ?? "",

        emprendedorCargo: e.emprendedor?.cargo ?? "", emprendedorTelefono: e.emprendedor?.telefono ?? "", emprendedorCorreo: e.emprendedor?.correo ?? "",

    };

}

function validate(v) {

    const err = {};

    if (!v.nombre.trim()) err.nombre = REQUIRED;

    if (!v.rut) err.rut = REQUIRED;

    else if (!isValidRut(v.rut)) err.rut = "Ingrese un RUT válido.";

    else if (isSuspiciousRut(v.rut)) err.rut = "Ingrese un RUT real, no uno de ejemplo.";

    if (v.paginaWeb.trim() && !isValidWebsite(v.paginaWeb)) err.paginaWeb = "Ingrese una página válida, por ejemplo www.empresa.cl.";

    if (v.telefono && !isValidPhone(v.telefono)) err.telefono = "Ingrese un teléfono válido.";

    if (!v.correo.trim()) err.correo = REQUIRED;

    else if (!isValidEmail(v.correo)) err.correo = "Ingrese un correo válido.";

    if (!v.regionId) err.regionId = REQUIRED;

    if (!v.comuna) err.comuna = REQUIRED;

    if (!v.tipoBien) err.tipoBien = REQUIRED;

    if (!v.emprendedorNombre.trim()) err.emprendedorNombre = REQUIRED;

    else if (v.emprendedorNombre.trim().split(/\s+/).length < 2) err.emprendedorNombre = "Ingrese nombre y apellido.";

    if (v.emprendedorRut) {

        if (!isValidRut(v.emprendedorRut)) err.emprendedorRut = "Ingrese un RUT válido.";

        else if (isSuspiciousRut(v.emprendedorRut)) err.emprendedorRut = "Ingrese un RUT real, no uno de ejemplo.";

    }

    if (v.emprendedorTelefono && !isValidPhone(v.emprendedorTelefono)) err.emprendedorTelefono = "Ingrese un teléfono válido.";

    if (v.emprendedorCorreo.trim() && !isValidEmail(v.emprendedorCorreo)) err.emprendedorCorreo = "Ingrese un correo válido.";

    return err;

}

//formulario para crear o editar una empresa

export default function EmpresaForm() {
    
    const { id } = useLocalSearchParams();
    
    const router = useRouter();
    
    const { items: empresas, addItem, updateItem } = useStoredList("compraya_empresas");
    
    const editing = id ? empresas.find((e) => String(e.id) === String(id)) : null;

    //los valores se cargan una sola vez cuando la empresa ya esta disponible
    
    const [loadedFor, setLoadedFor] = useState(null);
    
    const [values, setValues] = useState(EMPTY);
    
    const [errors, setErrors] = useState({});

    const key = editing ? String(editing.id) : "nuevo";
    
    if (loadedFor !== key && (!id || editing)) {
    
        setLoadedFor(key);
    
        setValues(toValues(editing));
    
    }

    const set = (field, clean) => (text) => {
    
        setValues((p) => ({ ...p, [field]: clean ? clean(text) : text }));
    
        setErrors((p) => ({ ...p, [field]: undefined }));
    
    };

    const save = () => {
    
        const err = validate(values);
    
        if (Object.keys(err).length > 0) return setErrors(err);
    
        if (empresas.some((e) => e.rut === values.rut && String(e.id) !== String(editing?.id))) {
    
            return setErrors({ rut: "Ya existe una empresa con ese RUT." });
    
        }
    
        const data = {
    
            nombre: values.nombre.trim(), rut: values.rut, paginaWeb: values.paginaWeb.trim(), telefono: values.telefono,
    
            correo: values.correo.trim(), direccion: values.direccion.trim(), region: REGIONES.find((r) => r.id === values.regionId).nombre,
    
            comuna: values.comuna, tipoBien: values.tipoBien,
    
            emprendedor: {
    
                nombre: values.emprendedorNombre.trim(), rut: values.emprendedorRut, direccion: values.emprendedorDireccion.trim(),
    
                cargo: values.emprendedorCargo.trim(), telefono: values.emprendedorTelefono, correo: values.emprendedorCorreo.trim(),
    
            },
    
        };
    
        if (editing) updateItem(editing.id, data);
    
        else addItem(data);
    
        router.back();
    
    };

    const section = { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginVertical: 8 };

    return (
    
        <FormScreen>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={[section, { fontSize: 20 }]}>{editing ? "Editar empresa" : "Nueva empresa"}</Text>
        
            <TextField label="Nombre de la empresa *" value={values.nombre} onChangeText={set("nombre")} error={errors.nombre} placeholder="Ej: Los Lagos Spa" />
        
            <TextField label="RUT *" value={values.rut} onChangeText={set("rut", formatRut)} error={errors.rut} placeholder="Ej: 70.553.459-7" autoCapitalize="characters" />
        
            <TextField label="Página web" value={values.paginaWeb} onChangeText={set("paginaWeb")} error={errors.paginaWeb} autoCapitalize="none" placeholder="Ej: www.empresa.cl" />
        
            <TextField label="Teléfono" value={values.telefono} onChangeText={set("telefono", sanitizePhone)} error={errors.telefono} keyboardType="phone-pad" placeholder="Ej: +56994738390" />
        
            <TextField label="Correo electrónico *" value={values.correo} onChangeText={set("correo")} error={errors.correo} keyboardType="email-address" autoCapitalize="none" />
        
            <TextField label="Dirección local" value={values.direccion} onChangeText={set("direccion")} />
        
            <SelectField label="Región *" value={values.regionId} options={REGION_OPTIONS} error={errors.regionId}
        
                onChange={(regionId) => { setValues((p) => ({ ...p, regionId, comuna: "" })); setErrors((p) => ({ ...p, regionId: undefined, comuna: undefined })); }} />
            
            <SelectField label="Comuna *" value={values.comuna} options={getComunas(values.regionId).map((c) => ({ value: c, label: c }))}
            
                error={errors.comuna} disabled={!values.regionId} placeholder={values.regionId ? "Seleccionar" : "Primero elige la región"}
            
                onChange={(comuna) => { setValues((p) => ({ ...p, comuna })); setErrors((p) => ({ ...p, comuna: undefined })); }} />
            
            <SelectField label="Tipo de bien que ofrece *" value={values.tipoBien} options={TIPO_OPTIONS} error={errors.tipoBien}
                
                onChange={(tipoBien) => { setValues((p) => ({ ...p, tipoBien })); setErrors((p) => ({ ...p, tipoBien: undefined })); }} />

            <Text style={section}>Información del emprendedor</Text>
            
            <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginBottom: 10 }}>
            
                Si el RUT coincide con el de una cuenta registrada, esa persona verá esta empresa y su cargo en "Mi empresa".
            
            </Text>
            
            <TextField label="Nombre *" value={values.emprendedorNombre} onChangeText={set("emprendedorNombre", sanitizeName)} error={errors.emprendedorNombre} placeholder="Ej: Juan Carlos Pérez" />
            
            <TextField label="RUT" value={values.emprendedorRut} onChangeText={set("emprendedorRut", formatRut)} error={errors.emprendedorRut} autoCapitalize="characters" />
            
            <TextField label="Cargo" value={values.emprendedorCargo} onChangeText={set("emprendedorCargo")} placeholder="Ej: Gerente comercial" />
            
            <TextField label="Dirección" value={values.emprendedorDireccion} onChangeText={set("emprendedorDireccion")} />
            
            <TextField label="Teléfono" value={values.emprendedorTelefono} onChangeText={set("emprendedorTelefono", sanitizePhone)} error={errors.emprendedorTelefono} keyboardType="phone-pad" />
            
            <TextField label="Correo electrónico" value={values.emprendedorCorreo} onChangeText={set("emprendedorCorreo")} error={errors.emprendedorCorreo} keyboardType="email-address" autoCapitalize="none" />

            <Button title={editing ? "Guardar cambios" : "Guardar empresa"} onPress={save} style={{ marginTop: 8 }} />
        
        </FormScreen>
    
    );

}