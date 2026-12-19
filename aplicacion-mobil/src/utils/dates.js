const two = (n) => String(n).padStart(2, "0");

const toDate = (value) => {

    if (!value) return null;

    const d = value instanceof Date ? value : new Date(value);

    return Number.isNaN(d.getTime()) ? null : d;

};

export function formatDate(value) {

    const d = toDate(value);

    return d ? `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}` : "";

}

export function formatDateTime(value) {

    const d = toDate(value);

    return d ? `${formatDate(d)} ${two(d.getHours())}:${two(d.getMinutes())}` : "";

}

//la fecha de un pedido los antiguos solo traian un texto

export const orderDateText = (order) => (order?.createdAt ? formatDateTime(order.createdAt) : order?.date ?? "");

export function isoToDmy(iso) {

    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ""));

    return m ? `${m[3]}/${m[2]}/${m[1]}` : "";

}

export function dmyToIso(dmy) {

    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(dmy ?? ""));

    if (!m) return "";

    const [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];

    const date = new Date(y, mo - 1, d);

    const exists = date.getFullYear() === y && date.getMonth() === mo - 1 && date.getDate() === d;

    return exists ? `${y}-${m[2]}-${m[1]}` : "";

}

export const todayIso = () => {

    const d = new Date();

    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

};

//escribe dd/mm/aaaa mientras la persona teclea solo numeros

export function dmyInput(value) {

    const digits = String(value).replace(/\D/g, "").slice(0, 8);

    if (digits.length <= 2) return digits;

    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;

    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;

}