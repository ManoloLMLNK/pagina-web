//PDF de una cotizacion se crea y se abre el menu de compartir del celular

import { formatCLP } from "./currency";
import { formatDate } from "./dates";
import { getStatus, getTotals } from "./quotes";
import { sharePdf } from "./sharePdf";

const date = (iso) => formatDate(iso) || "—";

const esc = (text) => String(text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function generateQuotePDF(quote, clientName, sellerName) {
    
    try {
    
        const { subtotal, iva, total } = getTotals(quote.items);
    
        const rows = quote.items
    
            .map((it) => `<p>${esc(it.name)} - ${esc(it.quantity)} x ${formatCLP(it.price)} = ${formatCLP(it.price * it.quantity)}</p>`)
        
            .join("");

        const html = `<html><head><meta charset="utf-8"/><style>
        
            body { font-family: Helvetica, Arial, sans-serif; padding: 24px; font-size: 13px; color: #111; }
            h1 { color: #5f4b8b; } p { margin: 4px 0; } .t { text-align: right; margin-top: 12px; }
            </style></head><body>
            <h1>CompraYa - Cotización</h1>
            <p>N°: ${esc(quote.id)}</p>
            <p>Estado: ${esc(getStatus(quote))}</p>
            <p>Cliente: ${esc(clientName)}</p>
            <p>Vendedor: ${esc(sellerName)}</p>
            <p>Solicitada: ${date(quote.createdAt)}</p>
            <p>Respondida: ${date(quote.answeredAt)}</p>
            <p>Válida hasta: ${date(quote.expiresAt)}</p>
            <div style="margin-top:16px">${rows}</div>
            <div class="t"><p>Valor neto: ${formatCLP(subtotal)}</p><p>IVA (19%): ${formatCLP(iva)}</p><p><strong>Total: ${formatCLP(total)}</strong></p></div>
            ${quote.answer ? `<p style="margin-top:16px">Respuesta del vendedor: ${esc(quote.answer)}</p>` : ""}
        </body></html>`;

        return await sharePdf(html, "Cotización CompraYa");
    
    } catch (e) {
    
        return { ok: false, error: e?.message ?? "No se pudo crear el PDF." };
    
    }

}