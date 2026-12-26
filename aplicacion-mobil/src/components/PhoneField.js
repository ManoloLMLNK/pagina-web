import { useEffect } from "react";
import TextField from "./TextField";
import PhoneFieldPrefix from "./PhoneFieldPrefix";
import { PHONE_DIGITS, phoneDigits, toPhone } from "../utils/phone";

//telefono de una sola casilla cn el prefijo chileno usan el telefono completo

export default function PhoneField({ label = "Teléfono", value, onChange, error, ...rest }) {
    
    const digits = phoneDigits(value);

    //si venia guardado en otro formato se deja en el formato correcto
    
    useEffect(() => {
    
        const normal = toPhone(digits);
    
        if (value && value !== normal) onChange(normal);
    
    }, [value]);

    return (
    
        <TextField
    
            label={label}
            left={<PhoneFieldPrefix />}
            value={digits}
            onChangeText={(t) => onChange(toPhone(t.replace(/\D/g, "").slice(0, PHONE_DIGITS)))}
            keyboardType="number-pad"
            placeholder="12345678"
            maxLength={PHONE_DIGITS}
            error={error}
            {...rest}
        
        />
    
    );

}