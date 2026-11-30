
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sessions = new Map();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json({ limit: "20mb" }));

const DB_PATH = path.join(__dirname, "data", "db.json");

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

//agregue esto
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  const rut = sessions.get(token);

  const user = readDB().users.find(u => u.rut === rut);

  if (!user) {
    return res.status(401).json({
      ok: false,
      error: "Debes iniciar sesión."
    });
  }

  req.user = user;
  next();
}

function isAdmin(user) {
  return user.roles?.includes("administrador") ||
    user.role === "administrador";
}

//agregue esto


// Crear administrador principal si todavía no existe
async function initializeDB() {
  const db = readDB();

  const adminExists = db.users.some(
    (user) => user.rut === "11.111.111-1"
  );

  if (!adminExists) {
    db.users.push({
      rut: "11.111.111-1",
      fullName: "Administrador Principal",
      email: "admin@compraya.cl",
      phone: "+56911111111",
      birthDate: "01/01/1980",
      passwordHash: await bcrypt.hash("admin1234", 10),
      roles: ["administrador"],
      role: "administrador"
    });

    writeDB(db);
  }
}

// Comprobar que el servidor funciona
app.get("/api/status", (req, res) => {
  res.json({ ok: true, message: "Servidor CompraYa funcionando" });
});

// Obtener usuarios sin entregar contraseñas
app.get("/api/users", (req, res) => {
  const db = readDB();

  const users = db.users.map(({ passwordHash, ...user }) => user);

  res.json(users);
});

// Registrar usuario
app.post("/api/users/register", async (req, res) => {
  try {
    const { rut, fullName, email, birthDate, phones, addresses, password } = req.body;

    const db = readDB();

    if (db.users.some((user) => user.rut === rut)) {
      return res.status(409).json({
        ok: false,
        field: "rut",
        error: "Ya existe una cuenta con ese RUT."
      });
    }

    const emailExists = db.users.some(
      (user) => user.email?.toLowerCase() === email?.toLowerCase()
    );

    if (emailExists) {
      return res.status(409).json({
        ok: false,
        field: "email",
        error: "Este correo ya está registrado."
      });
    }

    const userPhones = phones || [];

    for (const phone of userPhones) {
      const exists = db.users.some((user) =>
        (user.phones || (user.phone ? [user.phone] : [])).includes(phone)
      );

      if (exists) {
        return res.status(409).json({
          ok: false,
          field: "phones",
          value: phone,
          error: "Este teléfono ya está registrado."
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = {
      rut,
      fullName,
      email,
      birthDate,
      phones: userPhones,
      phone: userPhones[0] || "",
      addresses: addresses || [],
      passwordHash,
      roles: ["comprador"],
      role: "comprador"
    };

    db.users.push(newUser);
    writeDB(db);

    const { passwordHash: ignored, ...safeUser } = newUser;

    res.status(201).json({ ok: true, user: safeUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ ok: false, error: "Error al registrar usuario." });
  }
});

// Iniciar sesión
app.post("/api/auth/login", async (req, res) => {
  const { rut, password } = req.body;
  const db = readDB();

  const user = db.users.find((item) => item.rut === rut);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({
      ok: false,
      error: "RUT o contraseña incorrectos."
    });
  }

  const { passwordHash, ...safeUser } = user;

  const token = crypto.randomBytes(32).toString("hex");

sessions.set(token, user.rut);

res.json({
  ok: true,
  user: safeUser,
  token
 });
});
//agregue esto

app.patch("/api/users/:rut", requireAuth, (req, res) => {
  const db = readDB();
  const rut = req.params.rut;

  if (req.user.rut !== rut && !isAdmin(req.user)) {
    return res.status(403).json({
      ok: false,
      error: "No tienes permiso."
    });
  }

  const user = db.users.find(u => u.rut === rut);

  if (!user) {
    return res.status(404).json({
      ok: false,
      error: "Usuario no encontrado."
    });
  }

  const allowed = [
    "fullName",
    "email",
    "phones",
    "addresses"
  ];

  if (isAdmin(req.user)) {
    allowed.push("empresaId", "cargo");
  }

  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  }

  if (Array.isArray(user.phones)) {
    user.phone = user.phones[0] || "";
  }

  writeDB(db);

  const { passwordHash, ...safeUser } = user;

  res.json({ ok: true, user: safeUser });
});

app.delete("/api/users/:rut", requireAuth, (req, res) => {
  const db = readDB();
  const rut = req.params.rut;

  if (!isAdmin(req.user)) {
    return res.status(403).json({
      ok: false,
      error: "No tienes permiso."
    });
  }

  if (rut === req.user.rut || rut === "11.111.111-1") {
    return res.status(400).json({
      ok: false,
      error: "No puedes eliminar esta cuenta."
    });
  }

  db.users = db.users.filter(u => u.rut !== rut);

  writeDB(db);

  res.json({ ok: true });
});

//agregue esto
// ==========================================
// GESTION DE EMPRESAS Y EMPRENDEDORES
// ==========================================

function rutKey(rut) {
    return String(rut || "")
        .replace(/[^0-9kK]/g, "")
        .toUpperCase();
}

function isCompanyOwner(user, empresa) {
    return rutKey(user.rut) ===
        rutKey(empresa.emprendedor?.rut);
}

// Obtener empresas

app.get("/api/empresas", requireAuth, (req, res) => {
    const db = readDB();
    const empresas = db.empresas || [];

    if (isAdmin(req.user)) {
        return res.json(empresas);
    }

    const propias = empresas.filter(empresa =>
        isCompanyOwner(req.user, empresa) ||
        String(req.user.empresaId || "") === String(empresa.id)
    );

    res.json(propias);
});

// Registrar empresa

app.post("/api/empresas", requireAuth, (req, res) => {
    if (!isAdmin(req.user)) {
        return res.status(403).json({
            ok: false,
            error: "No tienes permiso para registrar empresas."
        });
    }

    const db = readDB();

    if (!Array.isArray(db.empresas)) {
        db.empresas = [];
    }

    const data = req.body;

    if (!data.nombre || !data.rut || !data.emprendedor?.nombre) {
        return res.status(400).json({
            ok: false,
            error: "Faltan datos obligatorios."
        });
    }

    if (db.empresas.some(e => rutKey(e.rut) === rutKey(data.rut))) {
        return res.status(409).json({
            ok: false,
            error: "Ya existe una empresa con ese RUT."
        });
    }

    const empresa = {
        ...data,
        id: crypto.randomUUID()
    };

    db.empresas.push(empresa);

    writeDB(db);

    res.status(201).json({
        ok: true,
        empresa
    });
});

// Editar empresa

app.patch("/api/empresas/:id", requireAuth, (req, res) => {
    const db = readDB();

    const empresa = (db.empresas || []).find(
        e => e.id === req.params.id
    );

    if (!empresa) {
        return res.status(404).json({
            ok: false,
            error: "Empresa no encontrada."
        });
    }

    if (!isAdmin(req.user) && !isCompanyOwner(req.user, empresa)) {
        return res.status(403).json({
            ok: false,
            error: "No tienes permiso para editar esta empresa."
        });
    }

    const data = req.body;

    if (!isAdmin(req.user) && data.emprendedor &&
        rutKey(data.emprendedor.rut) !== rutKey(req.user.rut)) {
        return res.status(403).json({
            ok: false,
            error: "No puedes cambiar al emprendedor."
        });
    }

    if (data.rut && db.empresas.some(e =>
        rutKey(e.rut) === rutKey(data.rut) &&
        e.id !== empresa.id
    )) {
        return res.status(409).json({
            ok: false,
            error: "Ya existe una empresa con ese RUT."
        });
    }

    const allowed = [
        "nombre",
        "rut",
        "paginaWeb",
        "telefono",
        "correo",
        "direccion",
        "region",
        "comuna",
        "tipoBien",
        "emprendedor"
    ];

    for (const field of allowed) {
        if (data[field] !== undefined) {
            empresa[field] = data[field];
        }
    }

    writeDB(db);

    res.json({
        ok: true,
        empresa
    });
});

// Eliminar empresa

app.delete("/api/empresas/:id", requireAuth, (req, res) => {
    if (!isAdmin(req.user)) {
        return res.status(403).json({
            ok: false,
            error: "No tienes permiso para eliminar empresas."
        });
    }

    const db = readDB();

    const empresa = (db.empresas || []).find(
        e => e.id === req.params.id
    );

    if (!empresa) {
        return res.status(404).json({
            ok: false,
            error: "Empresa no encontrada."
        });
    }

    db.empresas = db.empresas.filter(
        e => e.id !== req.params.id
    );

    // Desvincular empleados sin modificar sus roles

    db.users.forEach(user => {
        if (String(user.empresaId) === String(empresa.id)) {
            user.empresaId = "";
            user.cargo = "";
        }
    });

    writeDB(db);

    res.json({ ok: true });
});


// ==========================================
// GESTION DE PRODUCTOS Y SERVICIOS
// ==========================================

// Obtener publicaciones

app.get("/api/publicaciones", (req, res) => {
    const db = readDB();

    res.json(db.publicaciones || []);
});

// Registrar publicacion

app.post("/api/publicaciones", requireAuth, (req, res) => {

    if (!isAdmin(req.user) &&
        !req.user.roles?.includes("vendedor") &&
        req.user.role !== "vendedor") {

        return res.status(403).json({
            ok: false,
            error: "No tienes permiso para publicar."
        });
    }

    const db = readDB();

    if (!Array.isArray(db.publicaciones)) {
        db.publicaciones = [];
    }

    const data = req.body;

    if (!data.name ||
        !["productos", "servicios"].includes(data.tipo) ||
        !Number.isFinite(Number(data.price)) ||
        Number(data.price) <= 0) {

        return res.status(400).json({
            ok: false,
            error: "Datos de publicación incorrectos."
        });
    }

    const publication = {
        rating: 0,
        reviews: 0,
        images: [],
        ...data,
        id: `pub-${crypto.randomUUID()}`,
        sellerRut: req.user.rut,
        sellerName: req.user.fullName,
        createdAt: new Date().toISOString()
    };

    db.publicaciones.push(publication);

    writeDB(db);

    res.status(201).json(db.publicaciones);
});

// Editar publicacion

app.patch("/api/publicaciones/:id", requireAuth, (req, res) => {

    const db = readDB();

    const publication = (db.publicaciones || []).find(
        p => p.id === req.params.id
    );

    if (!publication) {
        return res.status(404).json({
            ok: false,
            error: "Publicación no encontrada."
        });
    }

    if (publication.sellerRut !== req.user.rut) {
        return res.status(403).json({
            ok: false,
            error: "No puedes editar esta publicación."
        });
    }

    const protectedFields = [
        "id",
        "sellerRut",
        "sellerName",
        "createdAt",
        "displayId",
        "tipo",
        "rating",
        "reviews"
    ];

    if (req.body.price !== undefined &&
        (!Number.isFinite(Number(req.body.price)) ||
        Number(req.body.price) <= 0)) {

        return res.status(400).json({
            ok: false,
            error: "Precio incorrecto."
        });
    }

    for (const field of Object.keys(req.body)) {
        if (!protectedFields.includes(field) &&
            !["__proto__", "constructor", "prototype"].includes(field)) {

            publication[field] = req.body[field];
        }
    }

    writeDB(db);

    res.json(db.publicaciones);
});

// Eliminar publicacion

app.delete("/api/publicaciones/:id", requireAuth, (req, res) => {

    const db = readDB();

    const publication = (db.publicaciones || []).find(
        p => p.id === req.params.id
    );

    if (!publication) {
        return res.status(404).json({
            ok: false,
            error: "Publicación no encontrada."
        });
    }

    if (!isAdmin(req.user) &&
        publication.sellerRut !== req.user.rut) {

        return res.status(403).json({
            ok: false,
            error: "No puedes eliminar esta publicación."
        });
    }

    db.publicaciones = db.publicaciones.filter(
        p => p.id !== req.params.id
    );

    writeDB(db);

    res.json(db.publicaciones);
});

// ==========================================
// GESTION DE COMPRAS Y VENTAS
// ==========================================

// Obtener compras de un usuario

app.get("/api/pedidos/:rut", requireAuth, (req, res) => {

    const db = readDB();

    const pedidos = (db.pedidos || []).filter(p =>
        p.buyerRut === req.params.rut &&
        (
            isAdmin(req.user) ||
            p.buyerRut === req.user.rut ||
            p.sellerRut === req.user.rut
        )
    );

    res.json(pedidos);
});

// Obtener pedidos para ventas y administracion

app.get("/api/pedidos", requireAuth, (req, res) => {

    const db = readDB();
    const pedidos = db.pedidos || [];

    if (isAdmin(req.user)) {
        return res.json(pedidos);
    }

    res.json(pedidos.filter(p =>
        p.buyerRut === req.user.rut ||
        p.sellerRut === req.user.rut
    ));
});

// Registrar una compra

app.post("/api/pedidos", requireAuth, (req, res) => {

    const db = readDB();

    if (!Array.isArray(db.pedidos)) {
        db.pedidos = [];
    }

    const data = req.body;

    if (!Array.isArray(data.items) ||
        data.items.length === 0 ||
        !Number.isFinite(Number(data.total)) ||
        Number(data.total) <= 0) {

        return res.status(400).json({
            ok: false,
            error: "Pedido incorrecto."
        });
    }

    const sellerRut = data.items[0].sellerRut || "";

    if (data.items.some(item =>
        (item.sellerRut || "") !== sellerRut
    )) {
        return res.status(400).json({
            ok: false,
            error: "El pedido debe pertenecer a un solo vendedor."
        });
    }

    if (db.pedidos.some(p =>
        String(p.id) === String(data.id)
    )) {
        return res.status(409).json({
            ok: false,
            error: "El pedido ya existe."
        });
    }

    const pedido = {
        id: data.id,
        date: data.date,
        createdAt: new Date().toISOString(),
        items: data.items,
        subtotal: data.subtotal,
        iva: data.iva,
        envio: data.envio,
        total: data.total,
        requiereDespacho: data.requiereDespacho,
        direccionDespacho: data.direccionDespacho,
        paymentMethod: data.paymentMethod,
        buyerRut: req.user.rut,
        sellerRut,
        sellerName: db.users.find(
            u => u.rut === sellerRut
        )?.fullName || "",
        estado: "Recibido",
        historial: [
            {
                estado: "Recibido",
                fecha: new Date().toISOString()
            }
        ]
    };

    db.pedidos.unshift(pedido);

    writeDB(db);

    res.status(201).json({
        ok: true,
        pedido
    });
});


initializeDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor CompraYa activo en puerto ${PORT}`);
  });
});
