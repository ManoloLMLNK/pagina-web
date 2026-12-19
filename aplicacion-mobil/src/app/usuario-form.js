import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import AddressListField from "../components/AddressListField";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import FormScreen from "../components/FormScreen";
import MultiTextField from "../components/MultiTextField";
import SelectField from "../components/SelectField";
import TextField from "../components/TextField";
import { findContactConflict, useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { useStoredList } from "../lib/useStoredList";
import { colors, fonts } from "../theme/theme";
import { addressToString, createAddress, filledAddresses, stringToAddress, validateAddresses } from "../utils/addresses";
import { createEntries, filledValues } from "../utils/entries";
import { validateEntries } from "../utils/profileValidation";
import { sanitizeName, sanitizePhone } from "../utils/text";
import { isValidEmail } from "../utils/validators";

const NO_COMPANY = "none";

//el administrador edita los datos de un cliente o cuenta y puede asignarlo a una empresa cn su cargo

export default function UsuarioForm() {
    
    const { rut } = useLocalSearchParams();
    
    const router = useRouter();
    
    const { users, updateProfile, changeUserRoles } = useAuth();
    
    const { items: clientes, updateItem } = useStoredList("compraya_clientes");
    
    const { items: empresas } = useStoredList("compraya_empresas");

    const account = users.find((u) => u.rut === rut);
    
    const cliente = clientes.find((c) => c.rut === rut);

    const [loaded, setLoaded] = useState(false);
    
    const [nombre, setNombre] = useState("");
    
    const [correo, setCorreo] = useState("");
    
    const [phones, setPhones] = useState([]);
    
    const [addresses, setAddresses] = useState([]);
    
    const [empresaId, setEmpresaId] = useState(NO_COMPANY);
    
    const [cargo, setCargo] = useState("");
    
    const [errors, setErrors] = useState({});
    
    const [notice, setNotice] = useState("");

    //se cargan los datos actuales una sola vez

    if (!loaded && (account || cliente)) {
    
        setLoaded(true);
    
        setNombre(account?.fullName ?? cliente?.nombre ?? "");
    
        setCorreo(account?.email ?? cliente?.correo ?? "");
    
        const ph = account?.phones ?? (account?.phone ? [account.phone] : cliente?.telefono ? [cliente.telefono] : []);
    
        setPhones(createEntries(ph));
    
        const ad = account?.addresses ?? (cliente?.direccion ? [cliente.direccion] : []);
    
        const saved = ad.map(stringToAddress);
    
        setAddresses(saved.length > 0 ? saved : [createAddress()]);
    
        const exists = account && empresas.some((e) => String(e.id) === String(account.empresaId));
    
        setEmpresaId(exists ? empresas.find((e) => String(e.id) === String(account.empresaId)).id : NO_COMPANY);
    
        setCargo(exists ? account.cargo ?? "" : "");
    
    }

    if (!account && !cliente) {
    
        return <FormScreen><Stack.Screen options={stackHeader} /><Text style={{ fontFamily: fonts.regular }}>No se encontró a la persona.</Text></FormScreen>;
    
    }

    const save = () => {
    
        const err = {};
    
        const name = nombre.trim();
    
        if (!name) err.nombre = "Campo obligatorio.";
    
        else if (name.split(/\s+/).length < 2) err.nombre = "Ingrese nombre y apellido.";
    
        if (!correo.trim()) err.correo = "Campo obligatorio.";
    
        else if (!isValidEmail(correo)) err.correo = "Correo no válido.";
    
        const phoneErrors = validateEntries(phones);
    
        if (Object.keys(phoneErrors).length > 0) err.phones = phoneErrors;
    
        const addrErrors = validateAddresses(addresses, { required: false });
    
        if (Object.keys(addrErrors).length > 0) err.addresses = addrErrors;
    
        if (Object.keys(err).length > 0) return setErrors(err);

        const phoneList = filledValues(phones);
    
        const addrList = filledAddresses(addresses).map(addressToString);
    
        const hasCompany = empresaId !== NO_COMPANY;

        //el correo y los telefonos no pueden ser de otra persona
    
        const known = [...users, ...clientes.map((c) => ({ rut: c.rut, email: c.correo, phones: c.telefono ? [c.telefono] : [] }))];
    
        const conflict = findContactConflict(known, { rut, email: correo.trim(), phones: phoneList });
    
        if (conflict) return setNotice(conflict.error);

        if (account) {
    
            const result = updateProfile(rut, {
    
                fullName: name, email: correo.trim(), phones: phoneList, addresses: addrList,
    
                empresaId: hasCompany ? empresaId : "", cargo: hasCompany ? cargo.trim() : "",
    
            });
    
            if (!result.ok) return setNotice(result.error);
    
            //quien queda asignado a una empresa tambien recibe el rol de vendedor
    
            const roles = account.roles ?? [account.role];
    
            if (hasCompany && !roles.includes("vendedor")) changeUserRoles(rut, [...roles, "vendedor"]);
    
        }
    
        if (cliente) {
    
            updateItem(cliente.id, { nombre: name, correo: correo.trim(), telefono: phoneList[0] ?? "", direccion: addrList[0] ?? "" });
    
        }
    
        router.back();
    
    };

    const companyOptions = [{ value: NO_COMPANY, label: "Sin empresa" }, ...empresas.map((e) => ({ value: e.id, label: e.nombre }))];
    
    const section = { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginVertical: 8 };

    return (
    
        <FormScreen>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={[section, { fontSize: 20 }]}>Editar datos</Text>
        
            <Text style={{ fontFamily: fonts.regular, fontSize: 14, marginBottom: 12 }}>RUT: {rut}</Text>
        
            <TextField label="Nombre completo *" value={nombre} onChangeText={(t) => { setNombre(sanitizeName(t)); setErrors((p) => ({ ...p, nombre: undefined })); }} error={errors.nombre} />
        
            <TextField label="Correo electrónico *" value={correo} onChangeText={(t) => { setCorreo(t); setErrors((p) => ({ ...p, correo: undefined })); }} error={errors.correo} keyboardType="email-address" autoCapitalize="none" />
        
            <MultiTextField label="Teléfonos" entries={phones} onChange={(n) => { setPhones(n); setErrors((p) => ({ ...p, phones: undefined })); }} errors={errors.phones ?? {}} max={5} addLabel="Agregar otro teléfono" sanitize={sanitizePhone} keyboardType="phone-pad" placeholder="Ej: +56994738390" />
        
            <AddressListField addresses={addresses} onChange={(n) => { setAddresses(n); setErrors((p) => ({ ...p, addresses: undefined })); }} errors={errors.addresses ?? {}} />

            <Text style={section}>Empresa</Text>
        
            <Text style={{ fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginBottom: 10 }}>
        
                Al asignar una empresa, la persona también recibe el rol de vendedor para ver "Mi empresa".
        
            </Text>
        
            {account ? (
        
                <>
                
                    <SelectField label="Empresa donde trabaja" value={empresaId} options={companyOptions} onChange={(v) => { setEmpresaId(v); if (v === NO_COMPANY) setCargo(""); }} />
                
                    {empresaId !== NO_COMPANY ? <TextField label="Cargo" value={cargo} onChangeText={setCargo} placeholder="Ej: Vendedor de tienda" /> : null}
                
                </>
            
            ) : (
            
                <Text style={{ fontFamily: fonts.regular, fontSize: 13, color: colors.muted }}>Esta persona no tiene cuenta, así que no se le puede asignar una empresa.</Text>
            
            )}

            <Button title="Guardar cambios" onPress={save} style={{ marginTop: 12 }} />
            
            <ConfirmDialog visible={Boolean(notice)} title="No se pudo completar" message={notice} confirmLabel="Entendido" onConfirm={() => setNotice("")} />
        
        </FormScreen>
    
    );

}