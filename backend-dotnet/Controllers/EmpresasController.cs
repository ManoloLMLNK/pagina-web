using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

[ApiController]
[Route("api/empresas")]
public class EmpresasController : BaseController
{
    public EmpresasController(
        DatabaseService database,
        AuthService auth)
        : base(database, auth)
    {
    }

    private static string RutKey(string rut)
    {
        return Regex.Replace(rut, "[^0-9kK]", "")
            .ToUpperInvariant();
    }

    private static bool IsOwner(
        JsonObject user,
        JsonObject empresa)
    {
        return RutKey(Text(user, "rut")) ==
            RutKey(Text(empresa["emprendedor"], "rut"));
    }

    [HttpGet]
    public IActionResult GetEmpresas()
    {
        return Execute((db, user) =>
        {
            var empresas = Collection(db, "empresas");

            if (IsAdmin(user!))
            {
                return Ok(empresas);
            }

            return Ok(DatabaseService.CopyArray(
                empresas.OfType<JsonObject>()
                    .Where(e =>
                        IsOwner(user!, e) ||
                        Text(user, "empresaId") == Text(e, "id")
                    )
            ));
        });
    }

    [HttpPost]
    public IActionResult CreateEmpresa(
        [FromBody] JsonObject data)
    {
        return Execute((db, user) =>
        {
            if (!IsAdmin(user!))
            {
                return Error(
                    403,
                    "No tienes permiso para registrar empresas."
                );
            }

            if (Text(data, "nombre") == "" ||
                Text(data, "rut") == "" ||
                Text(data["emprendedor"], "nombre") == "")
            {
                return Error(400, "Faltan datos obligatorios.");
            }

            var empresas = Collection(db, "empresas");

            if (empresas.Any(e =>
                RutKey(Text(e, "rut")) ==
                RutKey(Text(data, "rut"))))
            {
                return Error(
                    409,
                    "Ya existe una empresa con ese RUT."
                );
            }

            var empresa = data.DeepClone().AsObject();

            empresa["id"] = Guid.NewGuid().ToString();

            empresas.Add(empresa);

            Database.Write(db);

            return StatusCode(201, new
            {
                ok = true,
                empresa
            });
        });
    }

    [HttpPatch("{id}")]
    public IActionResult UpdateEmpresa(
        string id,
        [FromBody] JsonObject data)
    {
        return Execute((db, user) =>
        {
            var empresas = Collection(db, "empresas");

            var empresa = empresas.OfType<JsonObject>()
                .FirstOrDefault(e => Text(e, "id") == id);

            if (empresa == null)
            {
                return Error(404, "Empresa no encontrada.");
            }

            if (!IsAdmin(user!) && !IsOwner(user!, empresa))
            {
                return Error(
                    403,
                    "No tienes permiso para editar esta empresa."
                );
            }

            if (!IsAdmin(user!) &&
                data["emprendedor"] != null &&
                RutKey(Text(data["emprendedor"], "rut")) !=
                RutKey(Text(user, "rut")))
            {
                return Error(
                    403,
                    "No puedes cambiar al emprendedor."
                );
            }

            if (Text(data, "rut") != "" &&
                empresas.Any(e =>
                    Text(e, "id") != id &&
                    RutKey(Text(e, "rut")) ==
                    RutKey(Text(data, "rut"))))
            {
                return Error(
                    409,
                    "Ya existe una empresa con ese RUT."
                );
            }

            string[] allowed =
            {
                "nombre", "rut", "paginaWeb",
                "telefono", "correo", "direccion",
                "region", "comuna", "tipoBien",
                "emprendedor"
            };

            DatabaseService.CopyFields(
                empresa,
                data,
                allowed
            );

            Database.Write(db);

            return Ok(new
            {
                ok = true,
                empresa
            });
        });
    }

    [HttpDelete("{id}")]
    public IActionResult DeleteEmpresa(string id)
    {
        return Execute((db, user) =>
        {
            if (!IsAdmin(user!))
            {
                return Error(
                    403,
                    "No tienes permiso para eliminar empresas."
                );
            }

            var empresas = Collection(db, "empresas");

            var empresa = empresas.FirstOrDefault(e =>
                Text(e, "id") == id
            );

            if (empresa == null)
            {
                return Error(404, "Empresa no encontrada.");
            }

            empresas.Remove(empresa);

            foreach (var empleado in
                Collection(db, "users").OfType<JsonObject>())
            {
                if (Text(empleado, "empresaId") == id)
                {
                    empleado["empresaId"] = "";
                    empleado["cargo"] = "";
                }
            }

            Database.Write(db);

            return Ok(new { ok = true });
        });
    }
}