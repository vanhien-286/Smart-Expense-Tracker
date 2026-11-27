using System.ComponentModel.DataAnnotations;

namespace SmartExpenseTracker.Api.Dtos;

public record ExpenseRequest(
    [Range(0.01, 1e12)] decimal Amount,
    [Required, MaxLength(300)] string Description,
    [MaxLength(150)] string? Merchant,
    DateOnly Date,
    [Range(1, int.MaxValue)] int CategoryId);

public record ExpenseDto(
    int Id,
    decimal Amount,
    string Description,
    string? Merchant,
    DateOnly Date,
    int CategoryId,
    string CategoryName,
    string CategoryIcon,
    string CategoryColor,
    bool IsAutoCategorized);

public class ExpenseQuery
{
    public int? Year { get; set; }
    public int? Month { get; set; }
    public int? CategoryId { get; set; }
    public string? Search { get; set; }
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public record ExpenseListResponse(
    IReadOnlyList<ExpenseDto> Items,
    int Page,
    int PageSize,
    int TotalCount,
    decimal TotalAmount);   // tổng tiền của TOÀN BỘ kết quả lọc, không chỉ trang hiện tại