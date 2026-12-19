//limpia lo q escribe el usuario mientras tipea
//solo letras tildes ñ y espacios

export const sanitizeName = (value) => String(value ?? "").replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, "");

//solo numeros max 11 y un + opcional al inicio

export function sanitizePhone(value) {
    
    const text = String(value ?? "");
    
    const digits = text.replace(/\D/g, "").slice(0, 11);
    
    return text.startsWith("+") ? `+${digits}` : digits;

}