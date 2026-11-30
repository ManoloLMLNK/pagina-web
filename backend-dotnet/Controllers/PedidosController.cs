using Microsoft.AspNetCore.Mvc;
using System.Text.Json.Nodes;
using CompraYa.Api.Services;

namespace CompraYa.Api.Controllers;

[ApiController]
[Route("api/pedidos")]
public class PedidosController : BaseController
{
    public PedidosController(
        DatabaseService database,
        AuthService auth)
        : base(database, auth)
    {
    }

    [HttpGet("{rut}")]
    public IActionResult GetCompras(string rut)
    {
        return Execute((db, user) =>
        {
            var pedidos = Collection(db, "pedidos");

            var result = pedidos.Where(p =>
                Text(p, "buyerRut") == rut &&
                (
                    IsAdmin(user!) ||
                    Text(p, "buyerRut") == Text(user, "rut") ||
                    Text(p, "sellerRut") == Text(user, "rut")
                )
            );

            return Ok(DatabaseService.CopyArray(result));
        });
    }

    [HttpGet]
    public IActionResult GetPedidos()
    {
        return Execute((db, user) =>
        {
            var pedidos = Collection(db, "pedidos");

            if (IsAdmin(user!))
            {
                return Ok(pedidos);
            }

            var result = pedidos.Where(p =>
                Text(p, "buyerRut") == Text(user, "rut") ||
                Text(p, "sellerRut") == Text(user, "rut")
            );

            return Ok(DatabaseService.CopyArray(result));
        });
    }

    [HttpPost]
    public IActionResult CreatePedido(
        [FromBody] JsonObject data)
    {
        return Execute((db, user) =>
        {
            var pedidos = Collection(db, "pedidos");

            if (data["items"] is not JsonArray items ||
                items.Count == 0 ||
                items.Any(item => item is not JsonObject) ||
                !PositiveNumber(data["total"]))
            {
                return Error(400, "Pedido incorrecto.");
            }

            string sellerRut = Text(items[0], "sellerRut");

            if (items.Any(item =>
                Text(item, "sellerRut") != sellerRut))
            {
                return Error(
                    400,
                    "El pedido debe pertenecer a un solo vendedor."
                );
            }

            if (pedidos.Any(p =>
                Text(p, "id") == Text(data, "id")))
            {
                return Error(409, "El pedido ya existe.");
            }

            var seller = Collection(db, "users")
                .FirstOrDefault(u =>
                    Text(u, "rut") == sellerRut
                );

            var pedido = new JsonObject();

            string[] fields =
            {
                "id", "date", "items", "subtotal",
                "iva", "envio", "total",
                "requiereDespacho", "direccionDespacho",
                "paymentMethod"
            };

            DatabaseService.CopyFields(
                pedido,
                data,
                fields
            );

            pedido["createdAt"] = Now();
            pedido["buyerRut"] = Text(user, "rut");
            pedido["sellerRut"] = sellerRut;
            pedido["sellerName"] = Text(seller, "fullName");
            pedido["estado"] = "Recibido";

            pedido["historial"] = new JsonArray(
                new JsonObject
                {
                    ["estado"] = "Recibido",
                    ["fecha"] = Now()
                }
            );

            pedidos.Insert(0, pedido);

            Database.Write(db);

            return StatusCode(201, new
            {
                ok = true,
                pedido
            });
        });
    }
}