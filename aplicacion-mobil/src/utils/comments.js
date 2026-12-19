//comentarios y preguntas de cada publicacion

const key = (itemId) => `compraya_comentarios_${itemId}`;

//preguntas de ejemplo para q cada publicacion de ejemplo parta con 5

const reply = (text, date) => ({ text, date });

const SEED_COMMENTS = {
    
    p1: [
    
        { id: "seed-p1-1", author: "Tonoto 1", rut: null, date: "2026-10-28T15:20:00.000Z", text: "¿Viene con cable de carga incluido?", reply: reply("Sí, incluye cable USB-C y el estuche de carga.", "2026-10-28T18:00:00.000Z") },
        { id: "seed-p1-2", author: "Tonoto 2", rut: null, date: "2026-10-22T18:05:00.000Z", text: "¿Cuánto dura la batería con una carga completa?", reply: reply("Unas 5 horas de uso continuo y hasta 20 con el estuche.", "2026-10-22T20:30:00.000Z") },
        { id: "seed-p1-3", author: "Tonoto 3", rut: null, date: "2026-10-15T12:40:00.000Z", text: "¿Son compatibles con iPhone y Android?", reply: reply("Sí, funcionan con cualquier celular con Bluetooth.", "2026-10-15T14:10:00.000Z") },
        { id: "seed-p1-4", author: "Tonoto 4", rut: null, date: "2026-10-09T21:10:00.000Z", text: "¿Tienen garantía?", reply: reply("Tienen 3 meses de garantía por fallas de fábrica.", "2026-10-10T09:00:00.000Z") },
        { id: "seed-p1-5", author: "Tonoto 5", rut: null, date: "2026-10-02T10:30:00.000Z", text: "¿Hacen despacho a regiones?", reply: reply("Sí, despachamos a todo Chile con Starken o Chilexpress.", "2026-10-02T12:15:00.000Z") },
    
    ],
    
    s1: [
    
        { id: "seed-s1-1", author: "Tonoto 1", rut: null, date: "2026-10-30T14:00:00.000Z", text: "¿El valor incluye los productos de limpieza?", reply: reply("Sí, llevamos todos los productos e implementos.", "2026-10-30T16:20:00.000Z") },
        { id: "seed-s1-2", author: "Tonoto 2", rut: null, date: "2026-10-24T16:45:00.000Z", text: "¿Cuántas personas van a la casa?", reply: reply("Van dos personas, según el tamaño de la casa.", "2026-10-24T18:00:00.000Z") },
        { id: "seed-s1-3", author: "Tonoto 3", rut: null, date: "2026-10-17T11:15:00.000Z", text: "¿Cuánto demora el servicio en un departamento de 60 m²?", reply: reply("Alrededor de 3 a 4 horas.", "2026-10-17T13:40:00.000Z") },
        { id: "seed-s1-4", author: "Tonoto 4", rut: null, date: "2026-10-11T19:30:00.000Z", text: "¿Atienden los fines de semana?", reply: reply("Sí, de lunes a sábado entre 9:00 y 18:00.", "2026-10-11T21:00:00.000Z") },
        { id: "seed-s1-5", author: "Tonoto 5", rut: null, date: "2026-10-04T09:50:00.000Z", text: "¿Puedo pedir limpieza de ventanas también?", reply: reply("Claro, se agrega como adicional al presupuesto.", "2026-10-04T11:30:00.000Z") },
    
    ],

};

const sortNewestFirst = (list) => [...list].sort((a, b) => new Date(b.date) - new Date(a.date));

//si todavia no hay nada guardado para la publicacion se usan los de ejemplo

export function getComments(itemId) {

    try {

        const raw = localStorage.getItem(key(itemId));

        if (raw) {

            const parsed = JSON.parse(raw);

            if (Array.isArray(parsed)) return sortNewestFirst(parsed);

        }

    } catch {}

    return sortNewestFirst(SEED_COMMENTS[itemId] ?? []);

}

function save(itemId, list) {

    try {

        localStorage.setItem(key(itemId), JSON.stringify(list));

    } catch {}

    return sortNewestFirst(list);

}

//devuelven la lista actualizada

export function addComment(itemId, { author, rut, text }) {

    const newComment = {

        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        author,
        rut,
        text,
        date: new Date().toISOString(),

    };

    return save(itemId, [...getComments(itemId), newComment]);

}

export function removeComment(itemId, commentId) {

    return save(itemId, getComments(itemId).filter((c) => c.id !== commentId));

}

export function updateComment(itemId, commentId, rut, text) {

    const list = getComments(itemId).map((c) =>

        c.id === commentId && c.rut && c.rut === rut ? { ...c, text, edited: true, editedAt: new Date().toISOString() } : c

    );

    return save(itemId, list);

}