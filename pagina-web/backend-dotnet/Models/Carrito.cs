namespace CompraYa.Api.Models;

/// <summary>
/// Representa el carrito de compras asociado
/// a una cuenta de usuario de CompraYa.
/// </summary>
public class Carrito
{
    // RUT del usuario propietario del carrito.
    public string Rut { get; set; } = "";

    // Artículos agregados por el usuario.
    public List<DetalleCarrito> Items { get; set; }
        = new();
}