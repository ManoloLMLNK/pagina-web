using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

/// <summary>
/// Gestiona las publicaciones de productos y servicios.
/// Controla los permisos, precios, variantes y stock.
/// </summary>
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

    /// <summary>
    /// Valida los datos de una publicación.
    /// Los productos requieren stock válido.
    /// Los servicios no requieren control de stock.
    /// </summary>
    /// <param name="publication">
    /// Publicación que se desea validar.
    /// </param>
    private static string? ValidatePublication(
        JsonObject publication)
    {
        string tipo = Text(publication, "tipo");

        if (string.IsNullOrWhiteSpace(
                Text(publication, "name")) ||
            (tipo != "productos" && tipo != "servicios") ||
            !PositiveNumber(publication["price"]))
        {
            return "Datos de publicación incorrectos.";
        }

        // Comprueba la estructura de las variantes.
        if (publication["variants"] != null &&
            publication["variants"] is not JsonArray)
        {
            return "Formato de variantes incorrecto.";
        }

        var variants = publication["variants"] as JsonArray;

        // Valida las variantes de productos y servicios.
        if (variants != null && variants.Count > 0)
        {
            var identifiers = new HashSet<string>();
            long totalStock = 0;

            foreach (var item in variants)
            {
                if (item is not JsonObject variant)
                {
                    return "Variante incorrecta.";
                }

                string variantId = Text(variant, "id");

                if (string.IsNullOrWhiteSpace(variantId) ||
                    !identifiers.Add(variantId) ||
                    string.IsNullOrWhiteSpace(
                        Text(variant, "name")) ||
                    !PositiveNumber(variant["price"]))
                {
                    return "Datos de variante incorrectos.";
                }

                // Solo los productos requieren stock.
                if (tipo == "productos")
                {
                    if (!NonNegativeInteger(
                            variant["stock"],
                            out int stock))
                    {
                        return "Stock de variante incorrecto.";
                    }

                    totalStock += stock;
                }
            }

            if (tipo == "productos")
            {
                if (totalStock > int.MaxValue)
                {
                    return "Stock total fuera de rango.";
                }

                // El stock general corresponde a la
                // suma del stock de todas las variantes.
                publication["stock"] = (int)totalStock;
            }
        }
        else if (tipo == "productos")
        {
            // Valida productos que no tienen variantes.
            if (!NonNegativeInteger(
                    publication["stock"],
                    out int stock))
            {
                return "El stock debe ser un entero no negativo.";
            }
        }

        return null;
    }

    /// <summary>
    /// Obtiene todas las publicaciones disponibles.
    /// No requiere autenticación.
    /// </summary>
    [HttpGet]
    public IActionResult GetPublicaciones()
    {
        return Execute((db, user) =>
        {
            return Ok(Collection(db, "publicaciones"));

        }, requiresAuth: false);
    }

    /// <summary>
    /// Registra una publicación nueva.
    /// Solo vendedores y administradores pueden publicar.
    /// </summary>
    /// <param name="data">
    /// Datos de la nueva publicación.
    /// </param>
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

            var publicaciones =
                Collection(db, "publicaciones");

            var publication = new JsonObject
            {
                ["rating"] = 0,
                ["reviews"] = 0,
                ["images"] = new JsonArray()
            };

            // Protege los campos administrados
            // directamente por el servidor.
            var protectedFields = new HashSet<string>
            {
                "id", "sellerRut", "sellerName",
                "createdAt", "rating", "reviews",
                "__proto__", "constructor", "prototype"
            };

            DatabaseService.CopyFields(
                publication,
                data,
                data.Select(field => field.Key)
                    .Where(field =>
                        !protectedFields.Contains(field))
            );

            // Valida antes de guardar.
            string? validationError =
                ValidatePublication(publication);

            if (validationError != null)
            {
                return Error(400, validationError);
            }

            publication["id"] = $"pub-{Guid.NewGuid()}";
            publication["sellerRut"] = Text(user, "rut");
            publication["sellerName"] = Text(user, "fullName");
            publication["createdAt"] = Now();

            publicaciones.Add(publication);

            Database.Write(db);

            return StatusCode(201, publicaciones);
        });
    }

    /// <summary>
    /// Actualiza una publicación existente.
    /// Solo su propietario puede modificarla.
    /// Valida los datos completos después de aplicar
    /// los cambios parciales recibidos.
    /// </summary>
    /// <param name="id">Identificador de publicación.</param>
    /// <param name="data">Campos que se modificarán.</param>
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
                .FirstOrDefault(p =>
                    Text(p, "id") == id);

            if (publication == null)
            {
                return Error(
                    404,
                    "Publicación no encontrada."
                );
            }

            // Comprueba los permisos actuales.
            if (!IsAdmin(user!) &&
                !AuthService.HasRole(user!, "vendedor"))
            {
                return Error(
                    403,
                    "No tienes permiso para editar publicaciones."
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

            var protectedFields = new HashSet<string>
            {
                "id", "sellerRut", "sellerName",
                "createdAt", "displayId", "tipo",
                "rating", "reviews", "__proto__",
                "constructor", "prototype"
            };

            // Trabaja sobre una copia para conservar
            // los datos originales si falla la validación.
            var updated =
                publication.DeepClone().AsObject();

            DatabaseService.CopyFields(
                updated,
                data,
                data.Select(field => field.Key)
                    .Where(field =>
                        !protectedFields.Contains(field))
            );

            string? validationError =
                ValidatePublication(updated);

            if (validationError != null)
            {
                return Error(400, validationError);
            }

            // Reemplaza la publicación únicamente
            // cuando todos sus datos son válidos.
            int index = publicaciones.IndexOf(publication);

            publicaciones[index] = updated;

            Database.Write(db);

            return Ok(publicaciones);
        });
    }

    /// <summary>
    /// Elimina una publicación.
    /// Solo su propietario o un administrador
    /// pueden realizar esta operación.
    /// </summary>
    /// <param name="id">Identificador de publicación.</param>
    [HttpDelete("{id}")]
    public IActionResult DeletePublicacion(string id)
    {
        return Execute((db, user) =>
        {
            var publicaciones =
                Collection(db, "publicaciones");

            var publication = publicaciones
                .FirstOrDefault(p =>
                    Text(p, "id") == id);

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
