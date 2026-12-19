//reportes en PDF del administrador

import { categoryLabel, getAllItems } from "../data/catalog";
import { formatCLP } from "./currency";
import { formatDateTime } from "./dates";
import { sameRut } from "./rutMatch";
import { sharePdf } from "./sharePdf";

const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const STYLE = `

    body { font-family: Helvetica, Arial, sans-serif; color: #111; padding: 24px; font-size: 12px; }
    h1 { color: #5f4b8b; margin: 0 0 8px; }
    h2 { color: #5f4b8b; font-size: 14px; margin: 14px 0 4px; }
    p { margin: 3px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
    th { text-align: left; border-bottom: 2px solid #111; padding: 5px 3px; }  
    td { padding: 5px 3px; border-bottom: 1px solid #ddd; vertical-align: top; }

`;

async function makePdf(title, body) {
    
    const html = `<html><head><meta charset="utf-8"/><style>${STYLE}</style></head><body>

          <h1>CompraYa</h1><p><strong>${esc(title)}</strong></p>    
          <p>Emitido: ${esc(formatDateTime(new Date()))}</p>${body}</body></html>`;
    
    return sharePdf(html, title);

}

const table = (heads, rows) =>

    `<table><tr>${heads.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${rows
    
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    
        .join("")}</table>`;

export function usersReport(users, empresas) {
    
    const rows = users.map((u) => {
    
        const emp = empresas.find((e) => u.empresaId !== undefined && u.empresaId !== "" && String(e.id) === String(u.empresaId));
    
        return [u.fullName, u.rut, u.email, (u.roles ?? [u.role]).join(", "), emp ? `${emp.nombre}${u.cargo ? ` (${u.cargo})` : ""}` : "—"];
    
    });
    
    return makePdf("Reporte de usuarios", `<p>Total: ${users.length}</p>${table(["Nombre", "RUT", "Correo", "Roles", "Empresa"], rows)}`);

}

export function companiesReport(empresas, users) {

    const rows = empresas.map((e) => {

        const acc = users.find((u) => sameRut(u.rut, e.emprendedor?.rut));

        return [e.nombre, e.rut, e.tipoBien, `${e.comuna ?? ""} ${e.region ? `(${e.region})` : ""}`, e.emprendedor?.nombre ?? "—", acc ? "Con cuenta" : "Sin cuenta"];

    });

    return makePdf("Reporte de empresas", `<p>Total: ${empresas.length}</p>${table(["Empresa", "RUT", "Ofrece", "Ubicación", "Emprendedor", "Cuenta"], rows)}`);

}

export function inventoryReport() {

    const items = getAllItems();

    const rows = items.map((i) => {

        const stock = i.tipo !== "productos" ? "—" : i.variants?.length ? i.variants.map((v) => `${v.name}: ${v.stock}`).join(", ") : typeof i.stock === "number" ? String(i.stock) : "—";

        return [i.name, i.tipo === "productos" ? "Producto" : "Servicio", categoryLabel(i), formatCLP(i.price), stock, i.sellerName ?? "Plataforma"];

    });

    return makePdf("Reporte de publicaciones e inventario", `<p>Total: ${items.length}</p>${table(["Nombre", "Tipo", "Categoría", "Precio", "Stock", "Publicado por"], rows)}`);

}

export function platformReport(a) {

    return makePdf(

        "Resumen de la plataforma",
        `<p>Ganancia de la plataforma (5%): <strong>${formatCLP(a.commission)}</strong></p>
        <p>Total vendido (con IVA, sin reembolsos): ${formatCLP(a.totalSold)}</p>
        <p>Pedidos vigentes: ${a.orderCount}</p>
        <p>Usuarios registrados: ${a.userCount}</p>
        <h2>Ventas por mes</h2>${table(["Mes", "Monto"], a.salesByMonth.map((m) => [m.label, formatCLP(m.value)]))}
        <h2>Lo más vendido</h2>${table(["Publicación", "Unidades"], a.topItems.map((t) => [t.label, t.value]))}
        <h2>Usuarios por rol</h2>${table(["Rol", "Cantidad"], a.usersByRole.map((r) => [r.label, r.value]))}`
    
    );

}