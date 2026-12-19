import { formatDate } from "./dates";

//Juan Jo = Juan J

export function shortName(fullName = "") {
    
    const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
    
    if (parts.length === 0) return "Usuario";
    
    if (parts.length === 1) return parts[0];
    
    return `${parts[0]} ${parts[1][0].toUpperCase()}.`;

}

export const firstName = (fullName = "") => String(fullName).trim().split(/\s+/)[0] || "Usuario";

export const dateLabel = (iso) => formatDate(iso);