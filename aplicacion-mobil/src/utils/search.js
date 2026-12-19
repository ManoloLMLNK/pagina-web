//quita tildes mayusculas puntos guiones y espacios para comparar textos asi es mas facil buscar
//poeq si

function squash(text) {

    return String(text ?? "")

        .toLowerCase()
    
        .normalize("NFD")
    
        .replace(/[̀-ͯ]/g, "")
    
        .replace(/[.\-\s]/g, "");

    }

export function matchesSearch(fields, term) {

    const wanted = squash(term);

    if (!wanted) return true;

    return fields.some((field) => squash(field).includes(wanted));

}