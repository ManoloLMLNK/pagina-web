import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@mui/material";
import { useAuth } from "../../../context/AuthContext";
import { unreadCount } from "../../../utils/notifications";
import campanaIcon from "../../../assets/icons/campana.png";

//campana del encabezado cn la cantidad de avisos sin leer

export default function NotificationsBell() {

    const { currentUser } = useAuth();

    const navigate = useNavigate();

    const rut = currentUser?.rut;

    const [count, setCount] = useState(() => (rut ? unreadCount(rut) : 0));

    useEffect(() => {

        if (!rut) return undefined;

        const refresh = () => setCount(unreadCount(rut));

        refresh();

        const timer = setInterval(refresh, 2000);

        return () => clearInterval(timer);

    }, [rut]);

    return (

        <button type="button" className="icon-button" aria-label={`Notificaciones, ${count} sin leer`} onClick={() => navigate("/notificaciones")}>

            <Badge badgeContent={count} color="error" max={9}>

                <img src={campanaIcon} alt="" style={{ width: 26, height: 26 }} />

            </Badge>

        </button>

    );

}