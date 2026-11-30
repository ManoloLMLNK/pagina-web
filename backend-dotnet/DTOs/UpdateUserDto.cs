using System.Text.Json.Nodes;

namespace CompraYa.Api.DTOs;

public class UpdateUserDto
{
    public string? FullName { get; set; }
    public string? Email { get; set; }
    public List<string>? Phones { get; set; }
    public JsonArray? Addresses { get; set; }
    public JsonNode? EmpresaId { get; set; }
    public string? Cargo { get; set; }
}