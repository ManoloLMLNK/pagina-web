using System.Globalization;
using System.Text.Json.Nodes;

namespace CompraYa.Api.Services;

/// <summary>
/// Servicio que centraliza las reglas de negocio
/// relacionadas con el carrito y los pedidos.
/// Permite reutilizar las mismas validaciones
/// en la aplicación web y móvil.
/// </summary>
public static class CompraService
{
    /// <summary>
    /// Tasa de IVA utilizada por CompraYa.
    /// </summary>
    public const decimal IvaRate = 0.19m;

    /// <summary>
    /// Convierte un valor JSON a un número decimal.
    /// </summary>
    /// <param name="value">Valor que se desea convertir.</param>
    /// <returns>Valor numérico o cero si es incorrecto.</returns>
    public static decimal ReadNumber(JsonNode? value)
    {
        return decimal.TryParse(
            value?.ToString(),
            NumberStyles.Float,
            CultureInfo.InvariantCulture,
            out decimal number)
            ? number
            : 0;
    }

    /// <summary>
    /// Busca una variante mediante su identificador.
    /// </summary>
    /// <param name="publication">Publicación original.</param>
    /// <param name="variantId">Identificador de la variante.</param>
    /// <returns>Variante encontrada o null.</returns>
    public static JsonObject? FindVariant(
        JsonObject publication,
        string variantId)
    {
        if (publication["variants"] is JsonArray variants)
        {
            return variants
                .OfType<JsonObject>()
                .FirstOrDefault(v =>
                    DatabaseService.Text(v, "id") == variantId);
        }

        return null;
    }

    /// <summary>
    /// Calcula el precio vigente de una publicación.
    /// Utiliza el precio de la variante cuando corresponde
    /// y aplica las ofertas que todavía están vigentes.
    /// </summary>
    /// <param name="publication">Publicación original.</param>
    /// <param name="variant">Variante seleccionada.</param>
    /// <returns>Precio final por unidad.</returns>
    public static decimal CurrentPrice(
        JsonObject publication,
        JsonObject? variant)
    {
        decimal price = ReadNumber(
            variant?["price"] ?? publication["price"]
        );

        if (publication["offer"] is JsonObject offer)
        {
            decimal percent = ReadNumber(offer["percent"]);

            bool validDate = DateTime.TryParseExact(
                DatabaseService.Text(offer, "until"),
                "yyyy-MM-dd",
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out DateTime until
            );

            // La oferta es válida hasta finalizar
            // el día indicado como vencimiento.
            if (percent > 0 &&
                percent <= 100 &&
                validDate &&
                DateTime.Today <= until.Date)
            {
                price = Math.Round(
                    price * (1 - percent / 100),
                    0,
                    MidpointRounding.AwayFromZero
                );
            }
        }

        return price;
    }

    /// <summary>
    /// Comprueba si el comprador cumple la edad mínima
    /// requerida por una publicación.
    /// </summary>
    /// <param name="publication">Publicación seleccionada.</param>
    /// <param name="user">Usuario autenticado.</param>
    /// <returns>
    /// True si existe una restricción que impide la compra.
    /// </returns>
    public static bool IsAgeRestricted(
        JsonObject publication,
        JsonObject user)
    {
        decimal minimumAge =
            ReadNumber(publication["ageRestriction"]);

        // Conserva la regla existente del frontend,
        // que aplica restricciones adicionales sobre los 18 años.
        if (minimumAge <= 18)
        {
            return false;
        }

        string[] formats =
        {
            "yyyy-MM-dd",
            "yyyy/MM/dd",
            "dd-MM-yyyy",
            "dd/MM/yyyy",
            "d-M-yyyy",
            "d/M/yyyy"
        };

        bool validDate = DateTime.TryParseExact(
            DatabaseService.Text(user, "birthDate"),
            formats,
            CultureInfo.InvariantCulture,
            DateTimeStyles.None,
            out DateTime birthDate
        );

        // Si no se puede verificar la edad,
        // no se permite adquirir el servicio restringido.
        if (!validDate || birthDate > DateTime.Today)
        {
            return true;
        }

        int age = DateTime.Today.Year - birthDate.Year;

        // Comprueba si el usuario ya cumplió años.
        if (birthDate.Month > DateTime.Today.Month ||
            (birthDate.Month == DateTime.Today.Month &&
             birthDate.Day > DateTime.Today.Day))
        {
            age--;
        }

        return age < minimumAge;
    }

    /// <summary>
    /// Calcula el IVA correspondiente al subtotal.
    /// Redondea el resultado a pesos enteros.
    /// </summary>
    /// <param name="subtotal">
    /// Suma de los precios por las cantidades compradas.
    /// </param>
    /// <returns>IVA calculado.</returns>
    public static decimal CalculateIva(decimal subtotal)
    {
        return Math.Round(
            subtotal * IvaRate,
            0,
            MidpointRounding.AwayFromZero
        );
    }

    /// <summary>
    /// Retira del carrito las unidades compradas.
    /// Conserva los artículos que no forman parte del pedido.
    /// </summary>
    /// <param name="db">Datos almacenados en el servidor.</param>
    /// <param name="rut">RUT del comprador.</param>
    /// <param name="purchasedItems">Artículos comprados.</param>
    public static void RemovePurchasedItems(
        JsonObject db,
        string rut,
        JsonArray purchasedItems)
    {
        var carritos = DatabaseService.Collection(
            db,
            "carritos"
        );

        var carrito = carritos
            .OfType<JsonObject>()
            .FirstOrDefault(c =>
                DatabaseService.Text(c, "rut") == rut);

        // Permite realizar compras aunque el frontend
        // todavía no utilice el carrito del servidor.
        if (carrito == null)
        {
            return;
        }

        var items = DatabaseService.Collection(
            carrito,
            "items"
        );

        foreach (var purchased in purchasedItems)
        {
            string id = DatabaseService.Text(
                purchased,
                "id"
            );

            string variantId = DatabaseService.Text(
                purchased,
                "variantId"
            );

            var line = items
                .OfType<JsonObject>()
                .FirstOrDefault(item =>
                    DatabaseService.Text(item, "id") == id &&
                    DatabaseService.Text(item, "variantId") == variantId);

            if (line == null)
            {
                continue;
            }

            decimal purchasedQuantity = ReadNumber(
                purchased?["quantity"]
            );

            decimal cartQuantity = ReadNumber(
                line["quantity"]
            );

            decimal remaining =
                cartQuantity - purchasedQuantity;

            // Elimina la línea cuando se compraron
            // todas las unidades que estaban en el carrito.
            if (remaining <= 0)
            {
                items.Remove(line);
            }
            else
            {
                // Conserva las unidades no compradas.
                line["quantity"] = (int)remaining;
            }
        }

        // No guarda directamente el archivo.
        // El controlador de pedidos guardará conjuntamente
        // el pedido, el stock y el carrito actualizado.
    }
}