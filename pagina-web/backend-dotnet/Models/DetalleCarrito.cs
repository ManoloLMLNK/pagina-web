namespace CompraYa.Api.Models;

/// <summary>
/// Representa una línea del carrito de compras.
/// Puede corresponder a un producto, una variante
/// o un servicio.
/// </summary>
public class DetalleCarrito
{
    // Identificador de la publicación.
    public string Id { get; set; } = "";

    // Identificador opcional de la variante.
    public string? VariantId { get; set; }

    // Cantidad solicitada por el comprador.
    public int Quantity { get; set; }
}