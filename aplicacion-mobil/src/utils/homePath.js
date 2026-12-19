//a q pestaña va cada persona al iniciar sesion

export function homePathFor(user) {

    if (user?.role === "administrador") return "/(tabs)/admin";

    if (user?.role === "vendedor") return "/(tabs)/panel";

    return "/(tabs)";

}