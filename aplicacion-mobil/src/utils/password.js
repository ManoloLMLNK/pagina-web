export function hashPassword(password) {

    let hash = 5381;

    const text = `compraya:${password}`;

    for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;

    return `h${hash}`;

}

export const checkPassword = (password, hash) => hashPassword(password) === hash;