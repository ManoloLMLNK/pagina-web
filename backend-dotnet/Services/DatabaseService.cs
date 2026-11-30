using System.Text.Json;
using System.Text.Json.Nodes;

namespace CompraYa.Api.Services;

public class DatabaseService
{
    private readonly string _path;

    public object SyncRoot { get; } = new();

    public DatabaseService(
        IConfiguration configuration,
        IWebHostEnvironment environment)
    {
        string relativePath =
            configuration["Database:Path"] ?? "Data/db.json";

        _path = Path.Combine(
            environment.ContentRootPath,
            relativePath
        );
    }

    public JsonObject Read()
    {
        return JsonNode.Parse(
            File.ReadAllText(_path)
        )!.AsObject();
    }

    public void Write(JsonObject database)
    {
        string temporaryPath = _path + ".tmp";

        File.WriteAllText(
            temporaryPath,
            database.ToJsonString(
                new JsonSerializerOptions
                {
                    WriteIndented = true
                }
            )
        );

        File.Move(temporaryPath, _path, true);
    }

    public static JsonArray Collection(
        JsonObject database,
        string name)
    {
        if (database[name] is not JsonArray array)
        {
            array = new JsonArray();
            database[name] = array;
        }

        return array;
    }

    public static string Text(
        JsonNode? node,
        string property)
    {
        return node?[property]?.ToString() ?? "";
    }

    public static JsonObject SafeUser(JsonNode user)
    {
        JsonObject result =
            user.DeepClone().AsObject();

        result.Remove("passwordHash");

        return result;
    }

    public static JsonArray CopyArray(
        IEnumerable<JsonNode?> items)
    {
        return new JsonArray(
            items.Select(item => item?.DeepClone())
                 .ToArray()
        );
    }

    public static void CopyFields(
        JsonObject destination,
        JsonObject source,
        IEnumerable<string> fields)
    {
        foreach (string field in fields)
        {
            if (source.ContainsKey(field))
            {
                destination[field] =
                    source[field]?.DeepClone();
            }
        }
    }
}