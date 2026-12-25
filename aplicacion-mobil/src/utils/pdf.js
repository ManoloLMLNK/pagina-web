//comprobantes y reportes en PDF en el celular se crea el PDF y se abre el menu de compartir

import { formatCLP } from "./currency";
import { formatDateTime, orderDateText } from "./dates";
import { refundedAmount, transactionStatus } from "./orders";
import { sharePdf } from "./sharePdf";

const esc = (text) =>

    String(text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const STYLE = `


    body { font-family: Helvetica, Arial, sans-serif; color: #111; padding: 24px; font-size: 13px; }
    h1 { color: #5f4b8b; margin: 0 0 12px; }
    h2 { color: #5f4b8b; font-size: 15px; margin: 16px 0 6px; }
    p { margin: 3px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th { text-align: left; border-bottom: 2px solid #111; padding: 6px 4px; }
    td { padding: 6px 4px; border-bottom: 1px solid #ddd; vertical-align: top; }
    .r { text-align: right; }
    .totals { margin-top: 12px; text-align: right; }
    .total { font-size: 16px; font-weight: bold; margin-top: 6px; }
    .order { margin-top: 14px; padding-top: 8px; border-top: 1px solid #ccc; }  
    .small { font-size: 12px; margin-left: 12px; }
    
`;

//crea el PDF y abre el menu de compartir

async function makePdf(body) {

    const html = `<html><head><meta charset="utf-8"/><style>${STYLE}</style></head><body>${body}</body></html>`;
    
    return sharePdf(html, "Comprobante CompraYa");

}

//lineas del medio de pago q van en el comprobante

function paymentLines(order) {

    const p = order.payment;

    if (!p) return [`Método de pago: ${order.paymentMethod ?? "—"}`];

    const lines = [`Método de pago: ${p.label}`];

    if (p.method === "tarjeta") lines.push(`Tarjeta: ${p.brand ? `${p.brand} ` : ""}terminada en ${p.last4}`);

    if (p.method === "transferencia") lines.push(`Código de transferencia: ${p.transferCode}`);

    return lines;

}

const money = (envio) => (envio === 0 ? "Gratis" : formatCLP(envio));

export function generateOrderPDF(order) {

    const { id, date, items, subtotal, iva, envio, total, sellerName } = order;

    const rows = items

        .map((it) => `<tr><td>${esc(it.name)}</td><td class="r">${esc(it.quantity)}</td><td class="r">${formatCLP(it.price * it.quantity)}</td></tr>`)
    
        .join("");

    return makePdf(`
    
        <h1>CompraYa</h1>
        <p>N° de Pedido: #${esc(id)}</p>
        <p>Fecha: ${esc(orderDateText(order))}</p>
        ${sellerName ? `<p>Vendedor: ${esc(sellerName)}</p>` : ""}
        ${order.requiereDespacho !== undefined ? `<p>${order.requiereDespacho ? `Despacho a: ${esc(order.direccionDespacho)}` : "Sin despacho"}</p>` : ""}
        ${paymentLines(order).map((l) => `<p>${esc(l)}</p>`).join("")}
        <table><tr><th>Producto</th><th class="r">Cantidad</th><th class="r">Precio</th></tr>${rows}</table>
        <div class="totals">
        <p>Valor neto (sin IVA): ${formatCLP(subtotal)}</p>
        <p>IVA (19%): ${formatCLP(iva)}</p>
        <p>Envío: ${money(envio)}</p>
        <p class="total">Total: ${formatCLP(total)}</p>
        </div>`);

}

//pdf cn los productos del carrito su precio el iva y el total

export function generateCartPDF({ items, subtotal, iva, envio, total }) {

    const rows = items

        .map(
    
            (it) =>
    
                `<tr><td>${esc(it.name)}</td><td class="r">${formatCLP(it.price)}</td><td class="r">${esc(it.quantity)}</td><td class="r">${formatCLP(it.price * it.quantity)}</td></tr>`
    
        )

        .join("");

    return makePdf(`

        <h1>CompraYa</h1>
        <p>Detalle del carrito</p>
        <p>Fecha: ${esc(formatDateTime(new Date()))}</p>
        <table><tr><th>Producto</th><th class="r">Precio</th><th class="r">Cant.</th><th class="r">Subtotal</th></tr>${rows}</table>
        <div class="totals">
        <p>Subtotal: ${formatCLP(subtotal)}</p>
        <p>IVA (19%): ${formatCLP(iva)}</p>
        <p>Envío: ${money(envio)}</p>
        <p class="total">Total: ${formatCLP(total)}</p>
        </div>`);

}

//historial transaccional compras motivos de devoluciones aprobadas y capital reintegrado
//devuelve el nombre del cliente de cada pedido

export function generateHistoryPDF(orders, title, personName) {

    const sum = (list, value) => list.reduce((total, o) => total + value(o), 0);

    const returned = orders.filter((o) => o.devolucion?.estado === "Aprobada");

    const cancelled = orders.filter((o) => o.cancelacion);

    const paid = sum(orders, (o) => o.total ?? 0);

    const refunded = sum(orders, refundedAmount);

    const blocks = orders

        .map(
    
            (order) => `
      
        <div class="order">
        <p><strong>Pedido #${esc(order.id)} - ${esc(orderDateText(order))} - ${esc(transactionStatus(order))} (${esc(order.estado)})</strong></p>
        <p class="small">Cliente: ${esc(personName(order))} · Vendedor: ${esc(order.sellerName || "-")}</p>
        ${(order.items ?? []).map((it) => `<p class="small">${esc(it.name)} x ${esc(it.quantity)}: ${formatCLP(it.price * it.quantity)}</p>`).join("")}
        <p class="small">Total pagado: ${formatCLP(order.total ?? 0)} - ${esc(order.paymentMethod ?? "-")}</p>
        ${order.cancelacion ? `<p class="small">Motivo de cancelación: ${esc(order.cancelacion.motivo)}</p>` : ""}
        ${order.devolucion?.estado === "Aprobada" ? `<p class="small">Devolución aprobada. Motivo: ${esc(order.devolucion.motivo)}</p>` : ""}
        ${refundedAmount(order) > 0 ? `<p class="small">Reembolsado: ${formatCLP(refundedAmount(order))}</p>` : ""}
        </div>`
        
        )
        
        .join("");

    return makePdf(`
      
        <h1>CompraYa</h1>
        <p><strong>${esc(title)}</strong></p>
        <p>Emitido: ${esc(formatDateTime(new Date()))}</p>
        ${blocks}
        <h2>Resumen</h2>
        <p>Pedidos: ${orders.length}</p>
        <p>Total pagado: ${formatCLP(paid)}</p>
        <p>Reintegrado por devoluciones (${returned.length}): ${formatCLP(sum(returned, refundedAmount))}</p>
        <p>Reintegrado por cancelaciones (${cancelled.length}): ${formatCLP(sum(cancelled, refundedAmount))}</p>      
        <p><strong>Total neto (pagado menos reintegrado): ${formatCLP(paid - refunded)}</strong></p>`);

}