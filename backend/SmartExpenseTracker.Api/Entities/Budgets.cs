namespace SmartExpenseTracker.Api.Entities;

public class Budget
{
    public int Id { get; set; }

    public Guid UserId { get; set; }

    public int? CategoryId { get; set; }         // null = ngân sách tổng của tháng
    public Category? Category { get; set; }

    public decimal Amount { get; set; }
    public int Month { get; set; }
    public int Year { get; set; }
    public int AlertThresholdPercent { get; set; } = 80;
}