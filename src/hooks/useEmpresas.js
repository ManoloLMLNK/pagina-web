import { useEffect, useState, useCallback } from "react";

const API_URL =
    process.env.REACT_APP_API_URL ||
    "http://192.168.228.161:5000";

async function request(endpoint, method = "GET", data) {
    try {
        const token = localStorage.getItem("compraya_token");

        const response = await fetch(`${API_URL}${endpoint}`, {
            method,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            ...(data !== undefined
                ? { body: JSON.stringify(data) }
                : {})
        });

        const result = await response.json();

        if (!response.ok) {
            return {
                ...result,
                ok: false,
                error: result.error || "Error en el servidor."
            };
        }

        return result;

    } catch (error) {
        console.error(error);

        return {
            ok: false,
            error: "No se pudo conectar con la Raspberry."
        };
    }
}

export function useEmpresas() {

    const [items, setItems] = useState([]);

    // Obtener empresas desde el servidor

    const refresh = useCallback(async () => {
        const result = await request("/api/empresas");

        if (Array.isArray(result)) {
            setItems(result);
        } else if (result.ok === false) {
            setItems([]);
        }
    }, []);

    // Actualizar empresas cada 3 segundos

    useEffect(() => {
        refresh();

        const interval = setInterval(refresh, 3000);

        return () => clearInterval(interval);
    }, [refresh]);

    // Registrar empresa

    const addItem = async (data) => {
        const result = await request(
            "/api/empresas",
            "POST",
            data
        );

        if (result.ok) {
            await refresh();
        }

        return result;
    };

    // Editar empresa

    const updateItem = async (id, changes) => {
        const result = await request(
            `/api/empresas/${encodeURIComponent(id)}`,
            "PATCH",
            changes
        );

        if (result.ok) {
            await refresh();
        }

        return result;
    };

    // Eliminar empresa

    const removeItem = async (id) => {
        const result = await request(
            `/api/empresas/${encodeURIComponent(id)}`,
            "DELETE"
        );

        if (result.ok) {
            await refresh();
        }

        return result;
    };

    return {
        items,
        addItem,
        updateItem,
        removeItem
    };
}