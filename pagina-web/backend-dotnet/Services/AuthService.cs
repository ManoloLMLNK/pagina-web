using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text.Json.Nodes;

namespace CompraYa.Api.Services;

public class AuthService
{
    private readonly ConcurrentDictionary<string, string>
        _sessions = new();

    public string CreateToken(string rut)
    {
        string token = Convert.ToHexString(
            RandomNumberGenerator.GetBytes(32)
        ).ToLowerInvariant();

        _sessions[token] = rut;

        return token;
    }

    public JsonObject? GetUser(
        HttpRequest request,
        JsonObject database)
    {
        string authorization =
            request.Headers.Authorization.ToString();

        if (!authorization.StartsWith("Bearer "))
        {
            return null;
        }

        string token = authorization[7..];

        if (!_sessions.TryGetValue(token, out string? rut))
        {
            return null;
        }

        return DatabaseService
            .Collection(database, "users")
            .OfType<JsonObject>()
            .FirstOrDefault(user =>
                DatabaseService.Text(user, "rut") == rut
            );
    }

    public static bool HasRole(
        JsonObject user,
        string role)
    {
        if (DatabaseService.Text(user, "role") == role)
        {
            return true;
        }

        return user["roles"] is JsonArray roles &&
            roles.Any(item => item?.ToString() == role);
    }

    public static bool IsAdmin(JsonObject user)
    {
        return HasRole(user, "administrador");
    }
}