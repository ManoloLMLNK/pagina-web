//los telefonos son siempre chilenos

export const PHONE_PREFIX = "+569";

export const PHONE_DIGITS = 8;

//saca los 8 digitos de un telefono guardado en cualquier formato

export function phoneDigits(value) {
    
    const d = String(value ?? "").replace(/\D/g, "");
    
    let rest = d;
    
    if (d.startsWith("569")) rest = d.slice(3);
    
    else if (d.startsWith("56")) rest = d.slice(2);
    
    else if (d.startsWith("9") && d.length > PHONE_DIGITS) rest = d.slice(1);
    
    return rest.slice(0, PHONE_DIGITS);

}

//de los digitos escritos al telefono guardado

export const toPhone = (digits) => (digits ? `${PHONE_PREFIX}${String(digits).replace(/\D/g, "").slice(0, PHONE_DIGITS)}` : "");