using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using CompraYa.Api.DTOs;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : BaseController
{
    public AuthController(
        DatabaseService database,
        AuthService auth)
        : base(database, auth)
    {
    }

    [HttpPost("login")]
    public IActionResult Login(LoginDto data)
    {
        return Execute((db, currentUser) =>
        {
            var user = Collection(db, "users")
                .OfType<JsonObject>()
                .FirstOrDefault(item =>
                    Text(item, "rut") == data.Rut
                );

            if (user == null ||
                !BCrypt.Net.BCrypt.Verify(
                    data.Password,
                    Text(user, "passwordHash")
                ))
            {
                return Error(
                    401,
                    "RUT o contraseña incorrectos."
                );
            }

            string token = Auth.CreateToken(data.Rut);

            return Ok(new
            {
                ok = true,
                user = DatabaseService.SafeUser(user),
                token
            });

        }, requiresAuth: false);
    }
}