using System.ComponentModel.DataAnnotations;

namespace SmartExpenseTracker.Api.Dtos;

public record BudgetCreateRequest(
    [Range(0.01, 1e12)] decimal Amount,
    [Range(1, 12)] int Month,
    [Range(2000, 2100)] int Year,
    int? CategoryId,
    [Range(1, 100)] int AlertThresholdPercent = 80);

public record BudgetUpdateRequest(
    [Range(0.01, 1e12)] decimal Amount,
    [Range(1, 100)] int AlertThresholdPercent = 80);

public record BudgetDto(
    int Id,
    decimal Amount,
    int Month,
    int Year,
    int? CategoryId,
    string? CategoryName,
    int AlertThresholdPercent);