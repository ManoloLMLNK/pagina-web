import { birthDateError } from "./age";
import { filledValues } from "./entries";
import { isValidEmail, isValidPhone } from "./validators";

const REQUIRED = "Campo obligatorio.";

const phoneKey = (v) => {
    
    const d = String(v ?? "").replace(/\D/g, "");
    
    return d.length > 9 && d.startsWith("56") ? d.slice(2) : d;

};

//valida una lista de telefonos

export function validateEntries(list, { required = true } = {}) {
    
    const errors = {};
    
    const seen = new Set();
    
    list.forEach((entry, index) => {
    
        const value = entry.value.trim();
    
        if (!value) {
    
            if (required && index === 0) errors[entry.id] = REQUIRED;
    
            return;
    
        }
    
        if (!isValidPhone(value)) errors[entry.id] = "Teléfono no válido (8 a 15 dígitos).";
    
        else if (seen.has(phoneKey(value))) errors[entry.id] = "Este teléfono ya está agregado.";
    
        seen.add(phoneKey(value));
    
    });
    
    return errors;

}

//datos personales nombre correo fecha y telefonos

export function validateProfile({ fullName, email, birthDate, phones }) {
    
    const errors = {};
    
    const name = String(fullName ?? "").trim();
    
    if (!name) errors.fullName = REQUIRED;
    
    else if (name.split(/\s+/).length < 2) errors.fullName = "Ingrese nombre y apellido.";

    if (!String(email ?? "").trim()) errors.email = REQUIRED;
    
    else if (!isValidEmail(email)) errors.email = "Correo no válido.";

    const dateError = birthDateError(birthDate);
    
    if (dateError) errors.birthDate = dateError;

    const phoneErrors = validateEntries(phones);
    
    if (Object.keys(phoneErrors).length > 0) errors.phones = phoneErrors;
    
    return errors;

}

export { filledValues };

//PORQ SE GENERA UN ENTER CUANDO LE DOY A GUARDAR