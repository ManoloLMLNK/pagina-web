using System.Text.Json.Nodes;

namespace CompraYa.Api.Models;

public class Pedido
{
    public JsonNode? Id { get; set; }
    public string BuyerRut { get; set; } = "";
    public string SellerRut { get; set; } = "";
    public string SellerName { get; set; } = "";
    public decimal Total { get; set; }
    public string Estado { get; set; } = "Recibido";
    public JsonArray Items { get; set; } = new();
    public JsonArray Historial { get; set; } = new();
}