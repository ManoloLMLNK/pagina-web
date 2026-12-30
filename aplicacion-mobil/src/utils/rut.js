export function formatRut(value) {
  
    const raw = value.replace(/[^0-9kK]/g, "").toUpperCase();
  
    let clean = "";
  
    for (const char of raw) {

        if (clean.length >= 9 || clean.endsWith("K")) break;

        if (char === "K") {

            if (clean.length >= 7) clean += char;

        } else {

            clean += char;

        }

    }

    if (clean.length <= 1) return clean;

    const body = clean.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

    return `${body}-${clean.slice(-1)}`;

}