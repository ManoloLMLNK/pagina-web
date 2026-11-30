namespace CompraYa.Api.Models;

public class Usuario
{
    public string Rut { get; set; } = "";
    public string FullName { get; set; } = "";
    public string Email { get; set; } = "";
    public string BirthDate { get; set; } = "";
    public string Phone { get; set; } = "";
    public List<string> Phones { get; set; } = new();
    public string PasswordHash { get; set; } = "";
    public List<string> Roles { get; set; } = new();
    public string Role { get; set; } = "comprador";
}