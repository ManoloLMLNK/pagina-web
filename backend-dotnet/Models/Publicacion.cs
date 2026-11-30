namespace CompraYa.Api.Models;

public class Publicacion
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Tipo { get; set; } = "";
    public decimal Price { get; set; }
    public string SellerRut { get; set; } = "";
    public string SellerName { get; set; } = "";
    public string CreatedAt { get; set; } = "";
}