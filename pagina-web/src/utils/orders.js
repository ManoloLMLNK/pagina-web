import { increaseStock } from "../data/catalog";
import { notify } from "./notifications";

const API_URL =
    process.env.REACT_APP_API_URL ||
    "http://192.168.228.161:5000";

function orderRequest(endpoint, method = "GET", data) {

    try {

        const token = localStorage.getItem("compraya_token");

        const xhr = new XMLHttpRequest();

        xhr.open(
            method,
            `${API_URL}${endpoint}`,
            false
        );

        xhr.setRequestHeader(
            "Content-Type",
            "application/json"
        );

        if (token) {
            xhr.setRequestHeader(
                "Authorization",
                `Bearer ${token}`
            );
        }

        xhr.send(
            data !== undefined
                ? JSON.stringify(data)
                : null
        );

        const result = JSON.parse(xhr.responseText);

        if (xhr.status >= 200 && xhr.status < 300) {
            return result;
        }

        return {
            ok: false,
            error: result.error || "Error en el servidor."
        };

    } catch (error) {

        console.error(error);

        return {
            ok: false,
            error: "No se pudo conectar con la Raspberry."
        };
    }
}

//los estados por los q pasa un pedido en orden

export const ORDER_STATES = ["Recibido", "En preparación", "Enviado", "Entregado"];

export const CANCELLED = "Cancelado";

//estado de la transaccion pendiente completada o cancelada

export const TRANSACTION_STATES = ["Pendiente", "Completada", "Cancelada"];

export function transactionStatus(order) {

    if (order.estado === CANCELLED) return "Cancelada";

    return order.estado === "Entregado" ? "Completada" : "Pendiente";

}

//solo se puede cancelar antes de q se envie

export const canCancel = (order) => ["Recibido", "En preparación"].includes(order.estado ?? "Recibido");

//solo se puede pedir devolucion de un pedido entregado y una sola vez

export const canRequestReturn = (order) => order.estado === "Entregado" && !order.devolucion;

//plata devuelta al cliente

export const refundedAmount = (order) => order.reembolso?.monto ?? 0;

export function getOrders(rut) {

    if (!rut) return [];

    const result = orderRequest(
        `/api/pedidos/${encodeURIComponent(rut)}`
    );

    return Array.isArray(result) ? result : [];
}

function saveOrders(rut, list) {

    //los cambios de estado y devoluciones
    //se implementaran despues

    return false;
}

//el pedido mas nuevo queda primero y parte cn su historial de estados

function saveOrderRaw(rut, order) {

    if (!rut) {
        return {
            ok: false,
            error: "Debes iniciar sesión."
        };
    }

    return orderRequest(
        "/api/pedidos",
        "POST",
        order
    );
}

//una compra cancelada no cuenta cm compra

export function hasPurchased(rut, itemId) {

    if (!rut || !itemId) return false;

    return getOrders(rut).some(

        (order) => order.estado !== CANCELLED && (order.items ?? []).some((item) => String(item.id) === String(itemId))

    );

}

//los pedidos de todas las cuentas para las analiticas y para el historial de ventas

export function getAllOrders() {

    const result = orderRequest(
        "/api/pedidos"
    );

    return Array.isArray(result) ? result : [];
}

//el vendedor de un pedido

export function orderSellerRut(order) {

    return order.sellerRut ?? order.items?.[0]?.sellerRut ?? "";

}

//las ventas de un vendedor la mas nueva primero

export function getSalesBySeller(sellerRut) {

    return getAllOrders()

        .filter((order) => orderSellerRut(order) === sellerRut)

        .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));

}

//busca el pedido revisa si se puede cambiar y lo guarda

function changeOrder(buyerRut, orderId, change) {

    const list = getOrders(buyerRut);

    const order = list.find((o) => String(o.id) === String(orderId));

    if (!order) return { ok: false, error: "No se encontró el pedido." };

    const result = change(order);

    if (result.error) return { ok: false, error: result.error };

    const next = list.map((o) => (o === order ? result.order : o));

    return saveOrders(buyerRut, next) ? { ok: true } : { ok: false, error: "No se pudo guardar el cambio." };

}

const withHistory = (order, estado) => [

    ...(order.historial ?? [{ estado: order.estado, fecha: order.createdAt }]),

    { estado, fecha: new Date().toISOString() },

];

//cambia el estado de un pedido del comprador y deja el cambio en su historial

function updateOrderStatusRaw(buyerRut, orderId, estado) {

    if (!ORDER_STATES.includes(estado)) return { ok: false, error: "Estado no válido." };

    return changeOrder(buyerRut, orderId, (order) => {

        if (order.estado === CANCELLED) return { error: "El pedido está cancelado." };

        if (estado === order.estado) return { order };

        if (ORDER_STATES.indexOf(estado) < ORDER_STATES.indexOf(order.estado)) {

            return { error: "Un pedido no puede volver a un estado anterior." };

        }

        return { order: { ...order, estado, historial: withHistory(order, estado) } };

    });

}

//cancelar devuelve todo lo pagado y repone el stock

function cancelOrderRaw(buyerRut, orderId, motivo) {

    let items = [];

    const result = changeOrder(buyerRut, orderId, (order) => {

        if (!canCancel(order)) return { error: "Este pedido ya no se puede cancelar." };

        if (!motivo.trim()) return { error: "Escribe el motivo." };

        items = order.items ?? [];

        const fecha = new Date().toISOString();

        return {

            order: {

                ...order,

                estado: CANCELLED,

                historial: withHistory(order, CANCELLED),

                cancelacion: { motivo: motivo.trim(), fecha },

                reembolso: { monto: order.total ?? 0, fecha },

            },

        };

    });

    if (result.ok) increaseStock(items);

    return result;

}

//la devolucion es del pedido completo

function requestReturnRaw(buyerRut, orderId, motivo) {

    return changeOrder(buyerRut, orderId, (order) => {

        if (!canRequestReturn(order)) return { error: "No se puede pedir devolución de este pedido." };

        if (!motivo.trim()) return { error: "Escribe el motivo." };

        return {

            order: { ...order, devolucion: { estado: "Solicitada", motivo: motivo.trim(), fecha: new Date().toISOString() } },

        };

    });

}

//el vendedor aprueba o rechaza al aprobar se reembolsa y se repone el stock

function resolveReturnRaw(buyerRut, orderId, approve, respuesta = "") {

    let items = [];

    const result = changeOrder(buyerRut, orderId, (order) => {

        if (order.devolucion?.estado !== "Solicitada") return { error: "Esta devolución ya fue resuelta." };

        if (!approve && !respuesta.trim()) return { error: "Explica por qué la rechazas." };

        const fecha = new Date().toISOString();

        if (approve) items = order.items ?? [];

        return {

            order: {

                ...order,

                devolucion: {

                    ...order.devolucion,

                    estado: approve ? "Aprobada" : "Rechazada",

                    respuesta: respuesta.trim(),

                    fechaRespuesta: fecha,

                },

                ...(approve ? { reembolso: { monto: (order.total ?? 0) - (order.envio ?? 0), fecha } } : {}),

            },

        };

    });

    if (result.ok && approve) increaseStock(items);

    return result;

}

//lo de abajo es lo mismo de arriba

const findOrder = (buyerRut, orderId) => getOrders(buyerRut).find((o) => String(o.id) === String(orderId));

//una compra nueva se avisa al vendedor

export function saveOrder(rut, order) {

    const result = saveOrderRaw(rut, order);

    if (result?.ok) notify(orderSellerRut(order), `Nueva venta: pedido #${order.id}.`, "/ventas");

    return result;

}

//el vendedor cambia el estado se avisa al comprador

export function updateOrderStatus(buyerRut, orderId, estado) {

    const before = findOrder(buyerRut, orderId);

    const result = updateOrderStatusRaw(buyerRut, orderId, estado);

    if (result.ok && before && before.estado !== estado) {

        notify(buyerRut, `Tu pedido #${orderId} cambió a "${estado}".`, "/perfil");

    }

    return result;

}

//actor quien cancela se avisa a la otra parte

export function cancelOrder(buyerRut, orderId, motivo, actor = "comprador") {

    const before = findOrder(buyerRut, orderId);

    const result = cancelOrderRaw(buyerRut, orderId, motivo);

    if (result.ok && before) {

        if (actor === "vendedor") notify(buyerRut, `El vendedor canceló tu pedido #${orderId}. Se te devolvió lo pagado.`, "/perfil");

        else notify(orderSellerRut(before), `El comprador canceló el pedido #${orderId}.`, "/ventas");

    }

    return result;

}

//el comprador pide devolucion se avisa al vendedor

export function requestReturn(buyerRut, orderId, motivo) {

    const before = findOrder(buyerRut, orderId);

    const result = requestReturnRaw(buyerRut, orderId, motivo);

    if (result.ok && before) notify(orderSellerRut(before), `Solicitud de devolución del pedido #${orderId}.`, "/ventas");

    return result;

}

//el vendedor responde la devolucion se avisa al comprador

export function resolveReturn(buyerRut, orderId, approve, respuesta = "") {

    const result = resolveReturnRaw(buyerRut, orderId, approve, respuesta);

    if (result.ok) notify(buyerRut, `Tu devolución del pedido #${orderId} fue ${approve ? "aprobada y reembolsada" : "rechazada"}.`, "/perfil");

    return result;

}