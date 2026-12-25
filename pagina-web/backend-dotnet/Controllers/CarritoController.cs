using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

/// <summary>
/// Gestiona el carrito de compras de cada usuario.
/// Permite compartir los artículos entre la aplicación
/// web y la aplicación móvil.
/// </summary>
[ApiController]
[Route("api/carrito")]
public class CarritoController : BaseController
{
    public CarritoController(
        DatabaseService database,
        AuthService auth)
        : base(database, auth)
    {
    }

    /// <summary>
    /// Obtiene el carrito asociado al RUT del usuario.
    /// Si no existe, crea uno vacío.
    /// </summary>
    private static JsonArray GetCart(
        JsonObject db,
        string rut)
    {
        var carritos = Collection(db, "carritos");

        var carrito = carritos
            .OfType<JsonObject>()
            .FirstOrDefault(c => Text(c, "rut") == rut);

        if (carrito == null)
        {
            carrito = new JsonObject
            {
                ["rut"] = rut,
                ["items"] = new JsonArray()
            };

            carritos.Add(carrito);
        }

        return Collection(carrito, "items");
    }

    /// <summary>
    /// Busca una publicación mediante su identificador.
    /// </summary>
    private static JsonObject? FindPublication(
        JsonObject db,
        string id)
    {
        return Collection(db, "publicaciones")
            .OfType<JsonObject>()
            .FirstOrDefault(p => Text(p, "id") == id);
    }



    /// <summary>
    /// Busca una línea del carrito considerando
    /// la publicación y su variante.
    /// </summary>
    private static JsonObject? FindLine(
        JsonArray items,
        string id,
        string variantId)
    {
        return items
            .OfType<JsonObject>()
            .FirstOrDefault(item =>
                Text(item, "id") == id &&
                Text(item, "variantId") == variantId);
    }







    /// <summary>
    /// Obtiene el stock disponible de un producto
    /// o de una variante.
    /// Los servicios no tienen límite de stock.
    /// </summary>
    private static int? AvailableStock(
        JsonObject publication,
        JsonObject? variant)
    {
        if (Text(publication, "tipo") == "servicios")
        {
            return null;
        }

        JsonNode? stock =
            variant?["stock"] ?? publication["stock"];

        return NonNegativeInteger(stock, out int quantity)
            ? quantity
            : 0;
    }

    /// <summary>
    /// Construye la respuesta del carrito utilizando
    /// los datos actuales de las publicaciones.
    /// Calcula precios, stock, subtotal, IVA y total.
    /// </summary>
    private static JsonObject CartResponse(
        JsonObject db,
        JsonArray items)
    {
        var result = new JsonArray();

        decimal subtotal = 0;

        foreach (var item in items.OfType<JsonObject>())
        {
            string id = Text(item, "id");
            string variantId = Text(item, "variantId");

            var publication = FindPublication(db, id);

            // Omite publicaciones que fueron eliminadas.
            if (publication == null)
            {
                continue;
            }

            var variant = CompraService.FindVariant(
                publication,
                variantId
            );

            // Omite variantes que ya no existen.
            if (publication["variants"] is JsonArray variants &&
                variants.Count > 0 &&
                variant == null)
            {
                continue;
            }

            if (variantId != "" && variant == null)
            {
                continue;
            }

            if (!NonNegativeInteger(
                    item["quantity"],
                    out int quantity) ||
                quantity == 0)
            {
                continue;
            }

            int? stock = AvailableStock(
                publication,
                variant
            );

            decimal price = CompraService.CurrentPrice(
                publication,
                variant
            );

            string name = Text(publication, "name");

            if (variant != null)
            {
                name += $" ({Text(variant, "name")})";
            }

            // Construye una línea compatible con
            // los atributos del carrito del frontend.
            var line = new JsonObject
            {
                ["id"] = id,
                ["variantId"] = variantId == ""
                    ? null
                    : JsonValue.Create(variantId),
                ["name"] = name,
                ["price"] = price,
                ["tipo"] = Text(publication, "tipo"),
                ["quantity"] = quantity,
                ["sellerRut"] = Text(
                    publication,
                    "sellerRut"
                ),
                ["available"] =
                    stock == null || quantity <= stock
            };

            if (stock.HasValue)
            {
                line["stock"] = stock.Value;
            }

            result.Add(line);

            subtotal += price * quantity;
        }

        // Mantiene el cálculo utilizado por CompraYa.
        decimal iva = CompraService.CalculateIva(subtotal);

        decimal envio = 0;

        return new JsonObject
        {
            ["ok"] = true,
            ["items"] = result,
            ["subtotal"] = subtotal,
            ["iva"] = iva,
            ["envio"] = envio,
            ["total"] = subtotal + iva + envio
        };
    }

    /// <summary>
    /// Elimina referencias a publicaciones o variantes
    /// que ya no existen en el catálogo.
    /// </summary>
    private static bool RemoveInvalidLines(
        JsonObject db,
        JsonArray items)
    {
        bool changed = false;

        for (int i = items.Count - 1; i >= 0; i--)
        {
            if (items[i] is not JsonObject item)
            {
                items.RemoveAt(i);
                changed = true;
                continue;
            }

            var publication = FindPublication(
                db,
                Text(item, "id")
            );

            string variantId = Text(item, "variantId");

            bool invalid = publication == null;

            if (publication != null)
            {
                bool hasVariants =
                    publication["variants"] is JsonArray variants &&
                    variants.Count > 0;

                if (hasVariants)
                {
                    invalid = CompraService.FindVariant(
                        publication,
                        variantId
                    ) == null;
                }
                else
                {
                    invalid = variantId != "";
                }
            }

            if (invalid)
            {
                items.RemoveAt(i);
                changed = true;
            }
        }

        return changed;
    }

    /// <summary>
    /// Consulta el carrito del usuario autenticado.
    /// </summary>
    /// <returns>HTTP 200 con los artículos y totales.</returns>
    [HttpGet]
    public IActionResult GetCarrito()
    {
        return Execute((db, user) =>
        {
            var items = GetCart(
                db,
                Text(user, "rut")
            );

            // Limpia referencias eliminadas del catálogo.
            if (RemoveInvalidLines(db, items))
            {
                Database.Write(db);
            }

            return Ok(CartResponse(db, items));
        });
    }

    /// <summary>
    /// Agrega una publicación al carrito.
    /// Si ya existe, incrementa su cantidad.
    /// </summary>
    /// <param name="data">
    /// Identificador, variante y cantidad solicitada.
    /// </param>
    [HttpPost]
    public IActionResult AddItem(
        [FromBody] JsonObject data)
    {
        return ChangeItem(data, increment: true);
    }

    /// <summary>
    /// Actualiza la cantidad exacta de una línea.
    /// Una cantidad igual a cero elimina el artículo.
    /// </summary>
    /// <param name="data">
    /// Identificador, variante y nueva cantidad.
    /// </param>
    [HttpPatch]
    public IActionResult UpdateItem(
        [FromBody] JsonObject data)
    {
        return ChangeItem(data, increment: false);
    }

    /// <summary>
    /// Gestiona las validaciones comunes para agregar
    /// artículos o modificar sus cantidades.
    /// </summary>
    /// <param name="data">Datos solicitados.</param>
    /// <param name="increment">
    /// True para incrementar la cantidad.
    /// False para establecer una cantidad exacta.
    /// </param>
    private IActionResult ChangeItem(
        JsonObject data,
        bool increment)
    {
        return Execute((db, user) =>
        {
            string rut = Text(user, "rut");
            string id = Text(data, "id");
            string variantId = Text(data, "variantId");

            if (string.IsNullOrWhiteSpace(id))
            {
                return Error(
                    400,
                    "Identificador de publicación incorrecto."
                );
            }

            // Las cantidades deben ser números enteros.
            if (!NonNegativeInteger(
                    data["quantity"],
                    out int quantity))
            {
                return Error(
                    400,
                    "Cantidad incorrecta."
                );
            }

            if (increment && quantity == 0)
            {
                return Error(
                    400,
                    "La cantidad debe ser mayor que cero."
                );
            }

            var items = GetCart(db, rut);

            RemoveInvalidLines(db, items);

            var existing = FindLine(
                items,
                id,
                variantId
            );

            // PATCH requiere que la línea ya exista.
            if (!increment && existing == null)
            {
                return Error(
                    404,
                    "Artículo no encontrado en el carrito."
                );
            }

            // Una cantidad de cero elimina la línea.
            if (!increment && quantity == 0)
            {
                items.Remove(existing);

                Database.Write(db);

                return Ok(CartResponse(db, items));
            }

            var publication = FindPublication(db, id);

            if (publication == null)
            {
                return Error(
                    404,
                    "Publicación no encontrada."
                );
            }

            string tipo = Text(publication, "tipo");

            if (tipo != "productos" &&
                tipo != "servicios")
            {
                return Error(
                    400,
                    "Tipo de publicación incorrecto."
                );
            }

            var variant = CompraService.FindVariant(
                publication,
                variantId
            );

            // Si existen variantes, es obligatorio
            // seleccionar una de ellas.
            if (publication["variants"] is JsonArray variants &&
                variants.Count > 0 &&
                variant == null)
            {
                return Error(
                    400,
                    "Debes seleccionar una variante válida."
                );
            }

            if (variantId != "" && variant == null)
            {
                return Error(
                    400,
                    "Variante no encontrada."
                );
            }

            // Comprueba las restricciones de edad.
            if (CompraService.IsAgeRestricted(publication, user!))
            {
                return Error(
                    403,
                    "No cumples la edad mínima requerida."
                );
            }

            string sellerRut = Text(
                publication,
                "sellerRut"
            );

            // Verifica que la publicación pertenezca
            // a un vendedor registrado.
            if (string.IsNullOrWhiteSpace(sellerRut) ||
                !Collection(db, "users").Any(u =>
                    Text(u, "rut") == sellerRut))
            {
                return Error(
                    409,
                    "El vendedor no está disponible."
                );
            }

            // Mantiene la regla de un solo vendedor
            // por carrito de compras.
            foreach (var item in items.OfType<JsonObject>())
            {
                var other = FindPublication(
                    db,
                    Text(item, "id")
                );

                if (other != null &&
                    Text(other, "sellerRut") != sellerRut)
                {
                    return Error(
                        409,
                        "Tu carrito contiene productos de otro vendedor."
                    );
                }
            }

            int currentQuantity = 0;

            if (existing != null)
            {
                NonNegativeInteger(
                    existing["quantity"],
                    out currentQuantity
                );
            }

            // POST incrementa la cantidad.
            // PATCH establece una cantidad exacta.
            long wanted = increment
                ? (long)currentQuantity + quantity
                : quantity;

            if (wanted > int.MaxValue)
            {
                return Error(
                    400,
                    "Cantidad fuera del rango permitido."
                );
            }

            int? stock = AvailableStock(
                publication,
                variant
            );

            // Valida el stock sin descontarlo.
            if (stock.HasValue && wanted > stock.Value)
            {
                return Error(
                    409,
                    $"Stock insuficiente. Disponibles: {stock.Value}."
                );
            }

            if (existing != null)
            {
                existing["quantity"] = (int)wanted;
            }
            else
            {
                items.Add(new JsonObject
                {
                    ["id"] = id,
                    ["variantId"] = variantId == ""
                        ? null
                        : JsonValue.Create(variantId),
                    ["quantity"] = (int)wanted
                });
            }

            // Persiste el carrito asociado al usuario.
            Database.Write(db);

            return Ok(CartResponse(db, items));
        });
    }

    /// <summary>
    /// Elimina una publicación o variante específica
    /// del carrito del usuario autenticado.
    /// </summary>
    /// <param name="id">
    /// Identificador de la publicación.
    /// </param>
    /// <param name="variantId">
    /// Identificador opcional de la variante.
    /// </param>
    [HttpDelete("items")]
    public IActionResult RemoveItem(
        [FromQuery] string id,
        [FromQuery] string? variantId)
    {
        return Execute((db, user) =>
        {
            var items = GetCart(
                db,
                Text(user, "rut")
            );

            var item = FindLine(
                items,
                id,
                variantId ?? ""
            );

            if (item == null)
            {
                return Error(
                    404,
                    "Artículo no encontrado en el carrito."
                );
            }

            items.Remove(item);

            Database.Write(db);

            return Ok(CartResponse(db, items));
        });
    }

    /// <summary>
    /// Vacía completamente el carrito del usuario.
    /// No modifica el stock de las publicaciones.
    /// </summary>
    [HttpDelete]
    public IActionResult ClearCarrito()
    {
        return Execute((db, user) =>
        {
            var items = GetCart(
                db,
                Text(user, "rut")
            );

            items.Clear();

            Database.Write(db);

            return Ok(CartResponse(db, items));
        });
    }
}