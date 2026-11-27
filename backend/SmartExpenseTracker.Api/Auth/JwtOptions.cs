namespace SmartExpenseTracker.Api.Auth;

public class JwtOptions
{
    public const string Section = "Jwt";
    public string Key { get; set; } = default!;
    public string Issuer { get; set; } = default!;
    public string Audience { get; set; } = default!;
    public int ExpiryMinutes { get; set; } = 1440;
}