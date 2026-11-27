using System.ComponentModel.DataAnnotations;

namespace SmartExpenseTracker.Api.Dtops;

public record CategoryDto(int Id, string Name, string Icon, string Color, bool IsSystem);

public record CategoryRequest(
    [Required, MaxLength(100)] string Name,
    [MaxLength(10)] string? Icon,
    [RegularExpression("^#[0-9a-fA-F]{6}$", ErrorMessage = "Màu phải có dạng #RRGGBB")] string? Color
);