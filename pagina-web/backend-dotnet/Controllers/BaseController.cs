using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

public abstract class BaseController : ControllerBase
{
    protected readonly DatabaseService Database;
    protected readonly AuthService Auth;

    protected BaseController(
        DatabaseService database,
        AuthService auth)
    {
        Database = database;
        Auth = auth;
    }

/// <summary>
/// Ejecuta una operación sobre la base de datos,
/// controlando la autenticación, la concurrencia
/// y el manejo de excepciones.
/// </summary>
/// <param name="action">
/// Operación que se realizará sobre los datos.
/// </param>
/// <param name="requiresAuth">
/// Indica si la operación requiere autenticación.
/// </param>
/// <returns>
/// Respuesta HTTP correspondiente al resultado.
/// </returns>
protected IActionResult Execute(
    Func<JsonObject, JsonObject?, IActionResult> action,
    bool requiresAuth = true)
{
    // Impide modificaciones simultáneas sobre los datos
    // dentro de una misma instancia del backend.
    lock (Database.SyncRoot)
    {
        try
        {
            // Carga los datos persistidos.
            JsonObject db = Database.Read();

            // Obtiene al usuario mediante su token.
            JsonObject? user = Auth.GetUser(Request, db);

            // Valida la autenticación cuando es requerida.
            if (requiresAuth && user == null)
            {
                return Error(401, "Debes iniciar sesión.");
            }

            // Ejecuta la operación solicitada.
            return action(db, user);
        }
        catch (IOException ex)
        {
            // Registra errores de lectura o escritura.
            Console.Error.WriteLine(ex);

            return Error(
                500,
                "No se pudo acceder a los datos."
            );
        }
        catch (System.Text.Json.JsonException ex)
        {
            // Controla errores en la estructura JSON.
            Console.Error.WriteLine(ex);

            return Error(
                500,
                "Error al procesar los datos almacenados."
            );
        }
        catch (Exception ex)
        {
            // Controla excepciones inesperadas sin
            // exponer detalles internos al cliente.
            Console.Error.WriteLine(ex);

            return Error(
                500,
                "Ocurrió un error interno en el servidor."
            );
        }
    }
}

    protected IActionResult Error(
        int status,
        string message)
    {
        return StatusCode(status, new
        {
            ok = false,
            error = message
        });
    }

    protected static string Text(
        JsonNode? node,
        string property)
    {
        return DatabaseService.Text(node, property);
    }

    protected static JsonArray Collection(
        JsonObject db,
        string name)
    {
        return DatabaseService.Collection(db, name);
    }

    protected static bool IsAdmin(JsonObject user)
    {
        return AuthService.IsAdmin(user);
    }

    protected static string Now()
    {
        return DateTime.UtcNow.ToString(
            "yyyy-MM-ddTHH:mm:ss.fffZ"
        );
    }

    protected static bool PositiveNumber(JsonNode? value)
    {
        return double.TryParse(
            value?.ToString(),
            System.Globalization.NumberStyles.Float,
            System.Globalization.CultureInfo.InvariantCulture,
            out double number
        ) && double.IsFinite(number) && number > 0;
    }
    /// <summary>
/// Valida que un valor JSON represente un número
/// entero mayor o igual a cero.
/// </summary>
/// <param name="value">
/// Valor que se desea validar.
/// </param>
/// <param name="number">
/// Número entero obtenido después de la validación.
/// </param>
/// <returns>
/// True si el valor es un entero no negativo.
/// </returns>
protected static bool NonNegativeInteger(
    JsonNode? value,
    out int number)
{
    number = 0;

    return value is JsonValue jsonValue &&
           jsonValue.TryGetValue<int>(out number) &&
           number >= 0;
}
}