import { validateAddresses } from "./addresses";
import { validateProfile } from "./profileValidation";

const REQUIRED = "Campo obligatorio.";

//valida todo el formulario de registro

export function validateRegister(values, phones, addresses) {

    const errors = validateProfile({ ...values, phones });

    if (!values.rut.trim()) errors.rut = REQUIRED;

    const addressErrors = validateAddresses(addresses);

    if (Object.keys(addressErrors).length > 0) errors.addresses = addressErrors;

    if (!values.password) errors.password = REQUIRED;

    else if (values.password.length < 8) errors.password = "Mínimo 8 caracteres.";

    if (!values.confirmPassword) errors.confirmPassword = REQUIRED;

    else if (values.confirmPassword !== values.password) errors.confirmPassword = "Las contraseñas no coinciden.";

    return { errors, hasErrors: Object.keys(errors).length > 0 };

}