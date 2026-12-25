namespace CompraYa.Api.Models;

/// <summary>
/// Representa una publicación de un producto
/// o servicio dentro de CompraYa.
/// </summary>
public class Publicacion
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Tipo { get; set; } = "";
    public decimal Price { get; set; }

    // Cantidad disponible.
    // Los servicios pueden no tener stock.
    public int? Stock { get; set; }

    // Variantes disponibles de la publicación.
    public List<VariantePublicacion> Variants { get; set; }
        = new();

    public string SellerRut { get; set; } = "";
    public string SellerName { get; set; } = "";
    public string CreatedAt { get; set; } = "";
}