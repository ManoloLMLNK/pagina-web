import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MainTemplate from "../../components/templates/MainTemplate/MainTemplate";
import { useAuth } from "../../context/AuthContext";
import { clearNotifications, getNotifications, markAllRead } from "../../utils/notifications";

const boxStyle = { border: "1px solid #ececf0", borderRadius: 12, padding: 12, marginBottom: 10, background: "#fff", cursor: "pointer", textAlign: "left", width: "100%", font: "inherit" };

//lista de avisos de la persona al salir de la pantalla quedan marcados cm leidos

export default function NotificationsScreen() {

    const { currentUser } = useAuth();

    const navigate = useNavigate();

    const rut = currentUser?.rut;

    const [list, setList] = useState(() => (rut ? getNotifications(rut) : []));

    //se muestran los no leidos resaltados y se marcan al salir

    useEffect(() => {

        document.title = "CompraYa - Notificaciones";

        if (!rut) return undefined;

        const timer = setInterval(() => setList(getNotifications(rut)), 2000);

        return () => {

            clearInterval(timer);

            markAllRead(rut);

        };

    }, [rut]);

    if (!currentUser) return null;

    const handleClear = () => {

        clearNotifications(rut);

        setList([]);

    };

    return (

        <MainTemplate>

            <h2 className="section-title">Notificaciones</h2>

            {list.length === 0 && <p>No tienes notificaciones.</p>}

            {list.map((n) => (

                <button

                    key={n.id}
                    type="button"
                    onClick={() => n.link && navigate(n.link)}
                    style={{ ...boxStyle, ...(n.read ? {} : { borderColor: "#5f4b8b", background: "#f4f3fb" }) }}

                >

                    <div>{!n.read && <strong style={{ color: "#5f4b8b" }}>● </strong>}{n.text}</div>

                    <small style={{ color: "#7a7a80" }}>{new Date(n.createdAt).toLocaleString("es-CL")}</small>

                </button>

            ))}

            {list.length > 0 && <button type="button" onClick={handleClear}>Borrar todas</button>}

        </MainTemplate>

    );

}