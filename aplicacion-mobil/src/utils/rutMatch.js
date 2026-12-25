//compara dos RUT sin importar puntos guion ni mayusculas

const clean = (rut) => String(rut ?? "").replace(/[.\-\s]/g, "").toLowerCase();

export const sameRut = (a, b) => clean(a) !== "" && clean(a) === clean(b);