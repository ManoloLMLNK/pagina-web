using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

[ApiController]
[Route("api/publicaciones")]
public class PublicacionesController : BaseController
{
    public PublicacionesController(
        DatabaseService database,
        AuthService auth)
        : base(database, auth)
    {
    }

    [HttpGet]
    public IActionResult GetPublicaciones()
    {
        return Execute((db, user) =>
        {
            return Ok(Collection(db, "publicaciones"));

        }, requiresAuth: false);
    }

    [HttpPost]
    public IActionResult CreatePublicacion(
        [FromBody] JsonObject data)
    {
        return Execute((db, user) =>
        {
            if (!IsAdmin(user!) &&
                !AuthService.HasRole(user!, "vendedor"))
            {
                return Error(
                    403,
                    "No tienes permiso para publicar."
                );
            }

            string tipo = Text(data, "tipo");

            if (Text(data, "name") == "" ||
                (tipo != "productos" && tipo != "servicios") ||
                !PositiveNumber(data["price"]))
            {
                return Error(
                    400,
                    "Datos de publicación incorrectos."
                );
            }

            var publicaciones =
                Collection(db, "publicaciones");

            var publication = new JsonObject
            {
                ["rating"] = 0,
                ["reviews"] = 0,
                ["images"] = new JsonArray()
            };

            DatabaseService.CopyFields(
                publication,
                data,
                data.Select(field => field.Key)
            );

            publication["id"] = $"pub-{Guid.NewGuid()}";
            publication["sellerRut"] = Text(user, "rut");
            publication["sellerName"] = Text(user, "fullName");
            publication["createdAt"] = Now();

            publicaciones.Add(publication);

            Database.Write(db);

            return StatusCode(201, publicaciones);
        });
    }

    [HttpPatch("{id}")]
    public IActionResult UpdatePublicacion(
        string id,
        [FromBody] JsonObject data)
    {
        return Execute((db, user) =>
        {
            var publicaciones =
                Collection(db, "publicaciones");

            var publication = publicaciones
                .OfType<JsonObject>()
                .FirstOrDefault(p => Text(p, "id") == id);

            if (publication == null)
            {
                return Error(
                    404,
                    "Publicación no encontrada."
                );
            }

            if (Text(publication, "sellerRut") !=
                Text(user, "rut"))
            {
                return Error(
                    403,
                    "No puedes editar esta publicación."
                );
            }

            if (data.ContainsKey("price") &&
                !PositiveNumber(data["price"]))
            {
                return Error(400, "Precio incorrecto.");
            }

            var protectedFields = new HashSet<string>
            {
                "id", "sellerRut", "sellerName",
                "createdAt", "displayId", "tipo",
                "rating", "reviews", "__proto__",
                "constructor", "prototype"
            };

            DatabaseService.CopyFields(
                publication,
                data,
                data.Select(field => field.Key)
                    .Where(field =>
                        !protectedFields.Contains(field)
                    )
            );

            Database.Write(db);

            return Ok(publicaciones);
        });
    }

    [HttpDelete("{id}")]
    public IActionResult DeletePublicacion(string id)
    {
        return Execute((db, user) =>
        {
            var publicaciones =
                Collection(db, "publicaciones");

            var publication = publicaciones
                .FirstOrDefault(p => Text(p, "id") == id);

            if (publication == null)
            {
                return Error(
                    404,
                    "Publicación no encontrada."
                );
            }

            if (!IsAdmin(user!) &&
                Text(publication, "sellerRut") !=
                Text(user, "rut"))
            {
                return Error(
                    403,
                    "No puedes eliminar esta publicación."
                );
            }

            publicaciones.Remove(publication);

            Database.Write(db);

            return Ok(publicaciones);
        });
    }
}