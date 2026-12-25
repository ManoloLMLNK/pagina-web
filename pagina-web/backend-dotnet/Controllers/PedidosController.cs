using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

/// <summary>
/// Gestiona las compras y ventas de CompraYa.
/// Valida precios, cantidades, restricciones de edad
/// y stock antes de registrar un pedido.
/// Utilizado por la aplicación web y móvil.
/// </summary>
[ApiController]
[Route("api/pedidos")]
public class PedidosController : BaseController
{
    public PedidosController(
        DatabaseService database,
        AuthService auth)
        : base(database, auth)
    {
    }

    /// <summary>
    /// Obtiene las compras asociadas al RUT indicado.
    /// Solo devuelve pedidos autorizados para el usuario.
    /// </summary>
    /// <param name="rut">RUT del comprador.</param>
    [HttpGet("{rut}")]
    public IActionResult GetCompras(string rut)
    {
        return Execute((db, user) =>
        {
            var pedidos = Collection(db, "pedidos");

            var result = pedidos.Where(p =>
                Text(p, "buyerRut") == rut &&
                (
                    IsAdmin(user!) ||
                    Text(p, "buyerRut") == Text(user, "rut") ||
                    Text(p, "sellerRut") == Text(user, "rut")
                )
            );

            return Ok(DatabaseService.CopyArray(result));
        });
    }

    /// <summary>
    /// Obtiene los pedidos disponibles para el usuario.
    /// El administrador puede consultar todos los pedidos.
    /// Los demás usuarios consultan sus compras y ventas.
    /// </summary>
    [HttpGet]
    public IActionResult GetPedidos()
    {
        return Execute((db, user) =>
        {
            var pedidos = Collection(db, "pedidos");

            if (IsAdmin(user!))
            {
                return Ok(pedidos);
            }

            var result = pedidos.Where(p =>
                Text(p, "buyerRut") == Text(user, "rut") ||
                Text(p, "sellerRut") == Text(user, "rut")
            );

            return Ok(DatabaseService.CopyArray(result));
        });
    }

    /// <summary>
    /// Registra un pedido utilizando los datos reales
    /// de las publicaciones almacenadas en el servidor.
    /// Actualiza el stock y retira las unidades compradas
    /// del carrito del usuario.
    /// </summary>
    /// <param name="data">Datos del pedido recibido.</param>
    /// <returns>
    /// HTTP 201 si se registra correctamente.
    /// HTTP 400 si los datos son incorrectos.
    /// HTTP 403 si existe una restricción de edad.
    /// HTTP 404 si una publicación no existe.
    /// HTTP 409 si existe un conflicto de compra.
    /// </returns>
    [HttpPost]
    public IActionResult CreatePedido(
        [FromBody] JsonObject data)
    {
        return Execute((db, user) =>
        {
            var pedidos = Collection(db, "pedidos");

            // Valida la estructura general del pedido.
            if (data["items"] is not JsonArray items ||
                items.Count == 0 ||
                items.Any(item => item is not JsonObject) ||
                string.IsNullOrWhiteSpace(Text(data, "id")))
            {
                return Error(400, "Pedido incorrecto.");
            }

            // Evita registrar dos veces el mismo pedido.
            if (pedidos.Any(p =>
                Text(p, "id") == Text(data, "id")))
            {
                return Error(409, "El pedido ya existe.");
            }

            string buyerRut = Text(user, "rut");
            string sellerRut = "";

            var publicaciones =
                Collection(db, "publicaciones");

            var validatedItems = new JsonArray();

            decimal subtotal = 0;
            bool hasProducts = false;

            // Valida cada artículo utilizando
            // los datos almacenados en el servidor.
            foreach (var item in items.OfType<JsonObject>())
            {
                string id = Text(item, "id");
                string variantId = Text(item, "variantId");

                if (!NonNegativeInteger(
                        item["quantity"],
                        out int quantity) ||
                    quantity == 0)
                {
                    return Error(
                        400,
                        "Cantidad de compra incorrecta."
                    );
                }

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

                string publicationSeller =
                    Text(publication, "sellerRut");

                if (string.IsNullOrWhiteSpace(
                        publicationSeller))
                {
                    return Error(
                        400,
                        "Vendedor incorrecto."
                    );
                }

                // Obtiene el vendedor real del pedido.
                if (sellerRut == "")
                {
                    sellerRut = publicationSeller;
                }

                // Todos los artículos deben pertenecer
                // al mismo vendedor.
                if (sellerRut != publicationSeller)
                {
                    return Error(
                        400,
                        "El pedido debe pertenecer a un solo vendedor."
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

                // Valida la edad del comprador.
                if (CompraService.IsAgeRestricted(
                        publication,
                        user!))
                {
                    return Error(
                        403,
                        "No cumples la edad mínima requerida."
                    );
                }

                // Comprueba la variante seleccionada.
                var variant = CompraService.FindVariant(
                    publication,
                    variantId
                );

                bool hasVariants =
                    publication["variants"] is JsonArray
                    publicationVariants &&
                    publicationVariants.Count > 0;

                if (hasVariants && variant == null)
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

                // Obtiene el precio real de la publicación.
                decimal basePrice = CompraService.ReadNumber(
                    variant?["price"] ?? publication["price"]
                );

                if (basePrice <= 0)
                {
                    return Error(
                        409,
                        "La publicación tiene un precio incorrecto."
                    );
                }

                // Aplica las ofertas vigentes.
                decimal price = CompraService.CurrentPrice(
                    publication,
                    variant
                );

                // Comprueba que el precio mostrado al
                // comprador coincida con el precio actual.
                if (item["price"] == null ||
                    !decimal.TryParse(
                        item["price"]?.ToString(),
                        System.Globalization.NumberStyles.Float,
                        System.Globalization.CultureInfo.InvariantCulture,
                        out decimal requestedPrice) ||
                    requestedPrice != price)
                {
                    return Error(
                        409,
                        "El precio de una publicación cambió. " +
                        "Actualiza tu carrito antes de comprar."
                    );
                }

                // Los servicios no descuentan stock.
                if (tipo == "productos")
                {
                    hasProducts = true;

                    // PRODUCTOS CON VARIANTES.
                    if (hasVariants)
                    {
                        if (!NonNegativeInteger(
                                variant!["stock"],
                                out int variantStock) ||
                            variantStock < quantity)
                        {
                            return Error(
                                409,
                                $"Stock insuficiente para " +
                                $"{Text(publication, "name")}."
                            );
                        }

                        // Descuenta el stock de la variante.
                        variant["stock"] =
                            variantStock - quantity;

                        var variants =
                            publication["variants"]!.AsArray();

                        long totalStock = 0;

                        // Recalcula el stock general.
                        foreach (var v in variants)
                        {
                            if (v is not JsonObject variantData ||
                                !NonNegativeInteger(
                                    variantData["stock"],
                                    out int available))
                            {
                                return Error(
                                    409,
                                    "Stock de variante incorrecto."
                                );
                            }

                            totalStock += available;
                        }

                        if (totalStock > int.MaxValue)
                        {
                            return Error(
                                409,
                                "Stock total fuera de rango."
                            );
                        }

                        publication["stock"] =
                            (int)totalStock;
                    }
                    else
                    {
                        // PRODUCTOS SIN VARIANTES.
                        if (!NonNegativeInteger(
                                publication["stock"],
                                out int stock) ||
                            stock < quantity)
                        {
                            return Error(
                                409,
                                $"Stock insuficiente para " +
                                $"{Text(publication, "name")}."
                            );
                        }

                        publication["stock"] =
                            stock - quantity;
                    }
                }

                // Construye el nombre utilizando
                // los datos reales de la publicación.
                string name = Text(publication, "name");

                if (variant != null)
                {
                    name += $" ({Text(variant, "name")})";
                }

                // Guarda únicamente los datos validados.
                var validatedItem = new JsonObject
                {
                    ["id"] = id,
                    ["variantId"] = variantId == ""
                        ? null
                        : JsonValue.Create(variantId),
                    ["name"] = name,
                    ["tipo"] = tipo,
                    ["price"] = price,
                    ["quantity"] = quantity,
                    ["sellerRut"] = sellerRut
                };

                validatedItems.Add(validatedItem);

                // Calcula el subtotal real de la compra.
                subtotal += price * quantity;
            }

            // Comprueba que el vendedor exista.
            var seller = Collection(db, "users")
                .FirstOrDefault(u =>
                    Text(u, "rut") == sellerRut);

            if (seller == null)
            {
                return Error(
                    404,
                    "Vendedor no encontrado."
                );
            }

            // Calcula el IVA desde el servidor.
            decimal iva =
                CompraService.CalculateIva(subtotal);

            // Conserva el sistema actual de despacho.
            bool requiereDespacho = false;

            if (data["requiereDespacho"] != null)
            {
                if (data["requiereDespacho"] is not JsonValue shipping ||
                    !shipping.TryGetValue<bool>(
                        out requiereDespacho))
                {
                    return Error(
                        400,
                        "Información de despacho incorrecta."
                    );
                }
            }

            int envio = 0;

            if (data["envio"] != null &&
                !NonNegativeInteger(
                    data["envio"],
                    out envio))
            {
                return Error(
                    400,
                    "Costo de despacho incorrecto."
                );
            }

            string direccion =
                Text(data, "direccionDespacho");

            // Los servicios no requieren despacho.
            if (requiereDespacho && !hasProducts)
            {
                return Error(
                    400,
                    "Los servicios no requieren despacho."
                );
            }

            if (requiereDespacho &&
                string.IsNullOrWhiteSpace(direccion))
            {
                return Error(
                    400,
                    "Debes indicar una dirección de despacho."
                );
            }

            if (!requiereDespacho && envio != 0)
            {
                return Error(
                    400,
                    "No corresponde aplicar un costo de despacho."
                );
            }

            // Calcula el total definitivo.
            decimal total = subtotal + iva + envio;

            // Evita confirmar una compra con montos
            // diferentes a los mostrados al comprador.
            if (!MatchesAmount(data["subtotal"], subtotal) ||
                !MatchesAmount(data["iva"], iva) ||
                !MatchesAmount(data["total"], total))
            {
                return Error(
                    409,
                    "Los montos del pedido cambiaron. " +
                    "Actualiza el carrito antes de continuar."
                );
            }

            // Construye el pedido definitivo.
            var pedido = new JsonObject();

            string[] fields =
            {
                "id",
                "date",
                "paymentMethod"
            };

            DatabaseService.CopyFields(
                pedido,
                data,
                fields
            );

            // Los datos principales son asignados
            // directamente por el servidor.
            pedido["items"] = validatedItems;
            pedido["subtotal"] = subtotal;
            pedido["iva"] = iva;
            pedido["envio"] = envio;
            pedido["total"] = total;

            pedido["requiereDespacho"] =
                requiereDespacho;

            pedido["direccionDespacho"] =
                requiereDespacho ? direccion : "";

            pedido["createdAt"] = Now();
            pedido["buyerRut"] = buyerRut;
            pedido["sellerRut"] = sellerRut;
            pedido["sellerName"] = Text(seller, "fullName");
            pedido["estado"] = "Recibido";

            // Registra el estado inicial del pedido.
            pedido["historial"] = new JsonArray(
                new JsonObject
                {
                    ["estado"] = "Recibido",
                    ["fecha"] = Now()
                }
            );

            // Retira únicamente las unidades compradas
            // del carrito del usuario autenticado.
            CompraService.RemovePurchasedItems(
                db,
                buyerRut,
                validatedItems
            );

            pedidos.Insert(0, pedido);

            // Guarda el pedido, el stock y el carrito
            // en una única operación.
            // Si alguna validación falla, los cambios
            // realizados en memoria no se guardan.
            Database.Write(db);

            return StatusCode(201, new
            {
                ok = true,
                pedido
            });
        });
    }

    /// <summary>
    /// Comprueba que un monto recibido coincida
    /// con el monto calculado por el servidor.
    /// </summary>
    /// <param name="value">Monto recibido.</param>
    /// <param name="expected">Monto esperado.</param>
    private static bool MatchesAmount(
        JsonNode? value,
        decimal expected)
    {
        return decimal.TryParse(
            value?.ToString(),
            System.Globalization.NumberStyles.Float,
            System.Globalization.CultureInfo.InvariantCulture,
            out decimal amount
        ) && amount == expected;
    }
}