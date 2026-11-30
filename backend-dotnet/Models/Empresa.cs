using System.Text.Json.Nodes;

namespace CompraYa.Api.Models;

public class Empresa
{
    public string Id { get; set; } = "";
    public string Nombre { get; set; } = "";
    public string Rut { get; set; } = "";
    public string PaginaWeb { get; set; } = "";
    public string Telefono { get; set; } = "";
    public string Correo { get; set; } = "";
    public JsonNode? Direccion { get; set; }
    public string Region { get; set; } = "";
    public string Comuna { get; set; } = "";
    public JsonNode? TipoBien { get; set; }
    public JsonObject? Emprendedor { get; set; }
}