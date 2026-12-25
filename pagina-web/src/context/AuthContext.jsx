
import { createContext, useContext, useEffect, useState } from "react";
import { isAdult } from "../utils/age";

const AuthContext = createContext(null);

const API_URL = process.env.REACT_APP_API_URL || "http://192.168.228.161:5000";

const SESSION_KEY = "compraya_session";
const TOKEN_KEY = "compraya_token";
const ROLE_PRIORITY = ["administrador", "vendedor", "comprador"];

function withRoles(user) {
    const list = Array.isArray(user.roles) && user.roles.length > 0
        ? user.roles
        : [user.role];

    const roles = ROLE_PRIORITY.filter((r) => list.includes(r));
    const finalRoles = roles.length > 0 ? roles : ["comprador"];

    return { ...user, roles: finalRoles, role: finalRoles[0] };
}

const phoneKey = (v) => {
    const d = String(v ?? "").replace(/\D/g, "");
    return d.length > 9 && d.startsWith("56") ? d.slice(2) : d;
};

const emailKey = (v) => String(v ?? "").trim().toLowerCase();

const userPhones = (u) => u.phones ?? (u.phone ? [u.phone] : []);

export function findContactConflict(users, { rut, email, phones = [] }) {
    const others = users.filter((u) => u.rut !== rut);

    if (email && others.some((u) => emailKey(u.email) === emailKey(email))) {
        return {
            field: "email",
            error: "Este correo ya está registrado en otra cuenta."
        };
    }

    for (const phone of phones) {
        if (!phoneKey(phone)) continue;

        if (others.some((u) =>
            userPhones(u).some((p) => phoneKey(p) === phoneKey(phone))
        )) {
            return {
                field: "phones",
                value: phone,
                error: "Este teléfono ya está registrado en otra cuenta."
            };
        }
    }

    return null;
}

function loadSession() {
    try {
        const raw = localStorage.getItem(SESSION_KEY);

        if (!raw) return null;

        const { password, passwordHash, ...safeUser } = JSON.parse(raw);

        return withRoles(safeUser);
    } catch {
        return null;
    }
}

// Comunicacion con el servidor de la Raspberry

async function apiRequest(endpoint, method = "GET", data) {
  try {
    const token = localStorage.getItem(TOKEN_KEY);

    const response = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {})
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
    console.error("Error de conexión:", error);

    return {
      ok: false,
      error: "No se pudo conectar con el servidor."
    };
  }
}

export function AuthProvider({ children }) {

    const [users, setUsers] = useState([]);
    const [currentUser, setCurrentUser] = useState(loadSession);

    // Obtener usuarios desde la Raspberry

    const refreshUsers = async () => {
        const result = await apiRequest("/api/users");

        if (Array.isArray(result)) {
            setUsers(result.map(withRoles));
        }
    };

    // Actualizar usuarios cada 3 segundos

    useEffect(() => {
        refreshUsers();

        const interval = setInterval(refreshUsers, 3000);

        return () => clearInterval(interval);
    }, []);

    // La sesion sigue siendo individual para cada navegador

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem(
                SESSION_KEY,
                JSON.stringify(currentUser)
            );
        } else {
            localStorage.removeItem(SESSION_KEY);
        }
    }, [currentUser]);

    // Registrar usuario en el servidor

    const register = async ({
        rut,
        fullName,
        email,
        phones,
        addresses,
        password,
        birthDate
    }) => {

        if (users.some((u) => u.rut === rut)) {
            return {
                ok: false,
                field: "rut",
                error: "Ya existe una cuenta con ese RUT"
            };
        }

        if (!isAdult(birthDate)) {
            return {
                ok: false,
                field: "birthDate",
                error: "Debes ser mayor de 18 años para registrarte"
            };
        }

        const conflict = findContactConflict(users, {
            rut,
            email,
            phones
        });

        if (conflict) return { ok: false, ...conflict };

        const result = await apiRequest(
            "/api/users/register",
            "POST",
            {
                rut,
                fullName,
                email,
                phones,
                addresses,
                password,
                birthDate
            }
        );

        if (result.ok) {
            await refreshUsers();
        }

        return result;
    };

    // Iniciar sesion consultando al servidor

    const login = async (rut, password) => {

        const result = await apiRequest(
            "/api/auth/login",
            "POST",
            { rut, password }
        );

        if (!result.ok) return result;

        if (result.user.birthDate && !isAdult(result.user.birthDate)) {
            return {
                ok: false,
                error: "Debes ser mayor de 18 años para ingresar"
            };
        }
        localStorage.setItem(TOKEN_KEY, result.token);
        const safeUser = withRoles(result.user);

        setCurrentUser(safeUser);

        await refreshUsers();

        return { ok: true, user: safeUser };
    };

    const logout = () => {
      localStorage.removeItem(TOKEN_KEY);
      setCurrentUser(null);
    };

    // Funciones pendientes de conectar al servidor

    const changeUserRoles = async (rut, roles) => {
        const result = await apiRequest(
            `/api/users/${encodeURIComponent(rut)}`,
            "PATCH",
            { roles }
        );

        if (result.ok) {
            await refreshUsers();
        }

        return result;
    };

    const changeUserRole = (rut, role) =>
        changeUserRoles(rut, [role]);

// Eliminar usuario del servidor
    const removeUser = async (rut) => {
      const result = await apiRequest(
        `/api/users/${encodeURIComponent(rut)}`,
        "DELETE"
       );

  if (result.ok) {
    await refreshUsers();
  }

  return result;
};

// Actualizar usuario en el servidor
const updateProfile = async (rut, data) => {
  const conflict = findContactConflict(users, {
    rut,
    ...data
  });

  if (conflict) {
    return { ok: false, ...conflict };
  }

  const result = await apiRequest(
    `/api/users/${encodeURIComponent(rut)}`,
    "PATCH",
    data
  );

  if (result.ok) {
    if (currentUser?.rut === rut) {
      setCurrentUser(withRoles(result.user));
    }

    await refreshUsers();
  }

  return result;
};

    const addAdmin = (data) => {
        return {
            ok: false,
            error: "La creación de administradores aún no está conectada al servidor."
        };
    };

    return (
        <AuthContext.Provider
            value={{
                users,
                currentUser,
                register,
                login,
                logout,
                changeUserRole,
                changeUserRoles,
                addAdmin,
                updateProfile,
                removeUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);

    if (!ctx) {
        throw new Error("useAuth debe usarse dentro de <AuthProvider>");
    }

    return ctx;
}
