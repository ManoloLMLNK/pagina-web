using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text.Json.Nodes;
using CompraYa.Api.DTOs;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

[ApiController]
[Route("api/users")]
public class UsersController : BaseController
{
    public UsersController(
        DatabaseService database,
        AuthService auth)
        : base(database, auth)
    {
    }

    [HttpGet]
    public IActionResult GetUsers()
    {
        return Execute((db, currentUser) =>
        {
            var users = Collection(db, "users")
                .OfType<JsonObject>()
                .Select(DatabaseService.SafeUser)
                .ToList();

            return Ok(users);

        }, requiresAuth: false);
    }

    [HttpPost("register")]
    public IActionResult Register(RegisterDto data)
    {
        return Execute((db, currentUser) =>
        {
            var users = Collection(db, "users");

            if (string.IsNullOrWhiteSpace(data.Rut) ||
                string.IsNullOrWhiteSpace(data.Password) ||
                string.IsNullOrWhiteSpace(data.FullName) ||
                string.IsNullOrWhiteSpace(data.Email))
            {
                return Error(400, "Faltan datos obligatorios.");
            }

            if (users.Any(u => Text(u, "rut") == data.Rut))
            {
                return Conflict(new
                {
                    ok = false,
                    field = "rut",
                    error = "Ya existe una cuenta con ese RUT."
                });
            }

            if (users.Any(u =>
                Text(u, "email").Equals(
                    data.Email,
                    StringComparison.OrdinalIgnoreCase
                )))
            {
                return Conflict(new
                {
                    ok = false,
                    field = "email",
                    error = "Este correo ya está registrado."
                });
            }

            var phones = data.Phones ?? new List<string>();

            foreach (string phone in phones)
            {
                bool exists = users.Any(u =>
                {
                    if (u?["phones"] is JsonArray list)
                    {
                        return list.Any(p =>
                            p?.ToString() == phone
                        );
                    }

                    return Text(u, "phone") == phone;
                });

                if (exists)
                {
                    return Conflict(new
                    {
                        ok = false,
                        field = "phones",
                        value = phone,
                        error = "Este teléfono ya está registrado."
                    });
                }
            }

            var newUser = new JsonObject
            {
                ["rut"] = data.Rut,
                ["fullName"] = data.FullName,
                ["email"] = data.Email,
                ["birthDate"] = data.BirthDate,
                ["phones"] = JsonSerializer.SerializeToNode(phones),
                ["phone"] = phones.FirstOrDefault() ?? "",
                ["addresses"] =
                    data.Addresses?.DeepClone() ?? new JsonArray(),
                ["passwordHash"] =
                    BCrypt.Net.BCrypt.HashPassword(data.Password, 10),
                ["roles"] = new JsonArray(
                    JsonValue.Create("comprador")
                ),
                ["role"] = "comprador"
            };

            users.Add(newUser);

            Database.Write(db);

            return StatusCode(201, new
            {
                ok = true,
                user = DatabaseService.SafeUser(newUser)
            });

        }, requiresAuth: false);
    }

    [HttpPatch("{rut}")]
    public IActionResult UpdateUser(
        string rut,
        [FromBody] JsonObject data)
    {
        return Execute((db, currentUser) =>
        {
            if (Text(currentUser, "rut") != rut &&
                !IsAdmin(currentUser!))
            {
                return Error(403, "No tienes permiso.");
            }

            var user = Collection(db, "users")
                .OfType<JsonObject>()
                .FirstOrDefault(u => Text(u, "rut") == rut);

            if (user == null)
            {
                return Error(404, "Usuario no encontrado.");
            }

            var allowed = new List<string>
            {
                "fullName",
                "email",
                "phones",
                "addresses"
            };

            if (IsAdmin(currentUser!))
            {
                allowed.Add("empresaId");
                allowed.Add("cargo");
            }
            // Gestionar los roles de los usuarios
            if (data.ContainsKey("roles") || data.ContainsKey("role"))
            {
                if (!IsAdmin(currentUser!))
                {
                    return Error(403, "Solo un administrador puede cambiar roles.");
                }

                if (rut == Text(currentUser, "rut") ||
                    rut == "11.111.111-1" ||
                    IsAdmin(user))
                {
                    return Error(403, "No puedes modificar los roles de esta cuenta.");
                }

                if (data["roles"] is not JsonArray requestedRoles)
                {
                    return Error(400, "Debes enviar una lista de roles.");
                }

                foreach (var requestedRole in requestedRoles)
                {
                    if (requestedRole?.ToString() != "comprador" &&
                        requestedRole?.ToString() != "vendedor")
                    {
                        return Error(400, "Rol no permitido.");
                    }
                }

                bool isSeller = requestedRoles.Any(
                    r => r?.ToString() == "vendedor"
                );

                var newRoles = new JsonArray(
                    JsonValue.Create("comprador")
                );

                if (isSeller)
                {
                    newRoles.Add(JsonValue.Create("vendedor"));
                }

                user["roles"] = newRoles;
                user["role"] = isSeller ? "vendedor" : "comprador";
            }

            DatabaseService.CopyFields(
                user,
                data,
                allowed
            );

            if (user["phones"] is JsonArray phones)
            {
                user["phone"] =
                    phones.FirstOrDefault()?.ToString() ?? "";
            }

            Database.Write(db);

            return Ok(new
            {
                ok = true,
                user = DatabaseService.SafeUser(user)
            });
        });
    }

    [HttpDelete("{rut}")]
    public IActionResult DeleteUser(string rut)
    {
        return Execute((db, currentUser) =>
        {
            if (!IsAdmin(currentUser!))
            {
                return Error(403, "No tienes permiso.");
            }

            if (rut == Text(currentUser, "rut") ||
                rut == "11.111.111-1")
            {
                return Error(
                    400,
                    "No puedes eliminar esta cuenta."
                );
            }

            var users = Collection(db, "users");

            db["users"] = DatabaseService.CopyArray(
                users.Where(u => Text(u, "rut") != rut)
            );

            Database.Write(db);

            return Ok(new { ok = true });
        });
    }
}