using Microsoft.AspNetCore.Mvc;

namespace CompraYa.Api.Controllers;

[ApiController]
[Route("api/status")]
public class StatusController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            ok = true,
            message = "Servidor CompraYa funcionando"
        });
    }
}