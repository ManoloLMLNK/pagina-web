import { InputAdornment } from "@mui/material";
import { PHONE_PREFIX } from "../../../utils/phone";

//recuadro fijo a la izquierda del telefono pais y prefijo

export default function PhonePrefix() {

    return (

        <InputAdornment position="start" sx={{ "& p": { fontWeight: 600, color: "#5f4b8b" } }}>

            <span aria-label={`Chile, prefijo ${PHONE_PREFIX}`} style={{ fontWeight: 600, color: "#5f4b8b", whiteSpace: "nowrap" }}>

                CL {PHONE_PREFIX}

            </span>

        </InputAdornment>

    );

}