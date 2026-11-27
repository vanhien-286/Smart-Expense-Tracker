using System.ComponentModel.DataAnnotations;
namespace SmartExpenseTracker.Api.Dtos;

public record RegisterRequest(
    [Required, EmailAddress]
    string Email,
    [Required, MinLength(6)]
    string Password,
    [Required]
    string FullName
);
public record LoginRequest(
    [Required] string Email,
    [Required] string Password
);

public record AuthResponse(string Token, string Email, string FullName);