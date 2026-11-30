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

    protected IActionResult Execute(
        Func<JsonObject, JsonObject?, IActionResult> action,
        bool requiresAuth = true)
    {
        lock (Database.SyncRoot)
        {
            JsonObject db = Database.Read();

            JsonObject? user = Auth.GetUser(Request, db);

            if (requiresAuth && user == null)
            {
                return Error(
                    401,
                    "Debes iniciar sesión."
                );
            }

            return action(db, user);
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
}