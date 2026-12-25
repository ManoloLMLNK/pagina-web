namespace CompraYa.Api.Models;

/// <summary>
/// Representa una variante de un producto,
/// como una talla, color o presentación.
/// Cada variante posee su propio precio y stock.
/// </summary>
public class VariantePublicacion
{
    // Identificador único de la variante.
    public string Id { get; set; } = "";

    // Nombre descriptivo de la variante.
    public string Name { get; set; } = "";

    // Precio individual de la variante.
    public decimal Price { get; set; }

    // Cantidad disponible de esta variante.
    public int Stock { get; set; }
}