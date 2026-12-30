import { useEffect, useState } from "react";
import { Alert, Snackbar } from "@mui/material";
import { subscribeToast } from "../../../utils/toast";

//cartelito q aparece abajo unos segundos

export default function ToastHost() {

    const [toast, setToast] = useState(null);

    const [open, setOpen] = useState(false);

    useEffect(() => subscribeToast((t) => {

        setToast(t);

        setOpen(true);

    }), []);

    const handleClose = (_, reason) => {

        if (reason === "clickaway") return;

        setOpen(false);

    };

    return (

        <Snackbar

            key={toast?.id}
            open={open}
            autoHideDuration={2800}
            onClose={handleClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}

        >

            <Alert onClose={handleClose} severity={toast?.type === "error" ? "error" : toast?.type === "info" ? "info" : "success"} variant="filled" sx={{ width: "100%" }}>

                {toast?.message}

            </Alert>

        </Snackbar>

    );

}