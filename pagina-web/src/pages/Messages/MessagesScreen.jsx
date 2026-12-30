import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import MainTemplate from "../../components/templates/MainTemplate/MainTemplate";
import { useAuth } from "../../context/AuthContext";
import { getContacts, getConversation, sendMessage } from "../../utils/messages";

const boxStyle = { border: "1px solid #ddd", borderRadius: 12, padding: 16, marginBottom: 16, background: "#fff" };

const buttonStyle = { padding: "6px 14px", marginRight: 8, marginBottom: 8, border: "1px solid #5f4b8b", borderRadius: 999, background: "#fff", color: "#5f4b8b", cursor: "pointer" };

const activeStyle = { ...buttonStyle, background: "#5f4b8b", color: "#fff" };

const topicBoxStyle = { background: "#f4f3fb", border: "1px solid #ececf0", borderRadius: 8, padding: "8px 12px", margin: "0 0 12px", fontSize: "0.85rem" };

const sameTopic = (a, b) => (a?.type ?? "") === (b?.type ?? "") && String(a?.id ?? "") === String(b?.id ?? "") && (a?.name ?? "") === (b?.name ?? "");

//en la direccion cn rut de la otra persona

export default function MessagesScreen() {

    const { currentUser, users } = useAuth();

    //cn quien se esta hablando va en la direccion /mensajes

    const [params, setParams] = useSearchParams();

    const other = params.get("con") ?? "";

    const [text, setText] = useState(params.get("asunto") ?? "");

    const [error, setError] = useState("");

    //el tema viene de la direccion y se puede quitar

    const [topicRemoved, setTopicRemoved] = useState(false);

    const [, setVersion] = useState(0);

    useEffect(() => {

        document.title = "CompraYa - Mensajes";

        //si llega un mensaje desde otra pestaña se actualiza

        const refresh = () => setVersion((v) => v + 1);

        window.addEventListener("storage", refresh);

        return () => window.removeEventListener("storage", refresh);

    }, []);

    if (!currentUser) return null;

    const rut = currentUser.rut;

    const userName = (r) => users.find((u) => u.rut === r)?.fullName ?? r;

    const valid = other !== rut && users.some((u) => u.rut === other);

    const contacts = getContacts(rut);

    if (valid && !contacts.includes(other)) contacts.unshift(other);

    const messages = valid ? getConversation(rut, other) : [];

    const topicName = params.get("tema");

    const topic = topicName && !topicRemoved
        ? { type: params.get("tipoTema") === "pedido" ? "order" : "item", id: params.get("temaId") ?? "", name: topicName }
        : null;

    //los pedidos se ven en ventas o en el perfil

    const roles = currentUser.roles ?? [currentUser.role];

    const topicLink = topic ? (topic.type === "item" ? `/item/${topic.id}` : roles.includes("vendedor") || roles.includes("administrador") ? "/ventas" : "/perfil") : "";

    const openChat = (contact) => {

        setText("");

        setError("");

        setTopicRemoved(false);

        setParams({ con: contact });

    };

    const handleSubmit = (e) => {

        e.preventDefault();

        if (!text.trim()) return;

        if (sendMessage(rut, other, text, topic)) {

            setText("");

            setError("");

        } else {

            setError("No se pudo enviar el mensaje.");

        }

    };

    return (

        <MainTemplate>

            <h2 className="section-title">Mensajes</h2>

            {contacts.length === 0 && <p>Aún no tienes conversaciones. Puedes iniciar una desde la página de un producto.</p>}

            <div>

                {contacts.map((c) => (

                    <button key={c} type="button" style={c === other ? activeStyle : buttonStyle} onClick={() => openChat(c)}>

                        {userName(c)}

                    </button>

                ))}

            </div>

            {valid && (

                <div style={boxStyle}>

                    <h3 className="section-title">Chat con {userName(other)}</h3>

                    {topic && (

                        <div style={topicBoxStyle}>

                            {topic.type === "item" ? "Producto" : "Pedido"}:{" "}

                            <Link to={topicLink}><strong>{topic.name}</strong> ›</Link>

                            {" "}

                            <button type="button" onClick={() => setTopicRemoved(true)} style={{ border: "none", background: "none", color: "#7a7a80", cursor: "pointer", textDecoration: "underline", font: "inherit" }}>

                                Quitar tema

                            </button>

                        </div>

                    )}

                    {messages.length === 0 && <p>Escribe el primer mensaje.</p>}

                    {messages.map((m, i) => (

                        <div key={i} style={{ textAlign: m.from === rut ? "right" : "left", margin: "8px 0" }}>

                            {m.topic && !sameTopic(m.topic, messages[i - 1]?.topic) && (

                                <div style={{ fontSize: "0.75rem", color: "#5f4b8b", fontWeight: 600 }}>Sobre: {m.topic.name}</div>

                            )}

                            <span style={{ display: "inline-block", maxWidth: "80%", padding: "8px 12px", borderRadius: 12, textAlign: "left", overflowWrap: "anywhere", background: m.from === rut ? "#ece7f6" : "#f2f2f2" }}>

                                {m.text}

                            </span>

                            <div style={{ fontSize: "0.7rem", color: "#777" }}>{new Date(m.date).toLocaleString("es-CL")}</div>

                        </div>

                    ))}

                    {error && <p role="alert" style={{ color: "#d32f2f" }}>{error}</p>}

                    <form onSubmit={handleSubmit}>

                        <textarea

                            rows={2}
                            maxLength={500}
                            aria-label="Mensaje"
                            placeholder="Escribe un mensaje..."
                            style={{ width: "100%", boxSizing: "border-box", margin: "8px 0", padding: 8, font: "inherit" }}
                            value={text}
                            onChange={(e) => setText(e.target.value)}

                        />

                        <button type="submit" style={activeStyle} disabled={!text.trim()}>Enviar</button>

                    </form>

                </div>

            )}

        </MainTemplate>

    );

}