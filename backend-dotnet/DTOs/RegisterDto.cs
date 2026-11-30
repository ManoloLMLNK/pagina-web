using System.Text.Json.Nodes;

namespace CompraYa.Api.DTOs;

public class RegisterDto
{
    public string Rut { get; set; } = "";
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string BirthDate { get; set; } = "";
    public List<string>? Phones { get; set; }
    public JsonArray? Addresses { get; set; }
    public string Password { get; set; } = "";
}