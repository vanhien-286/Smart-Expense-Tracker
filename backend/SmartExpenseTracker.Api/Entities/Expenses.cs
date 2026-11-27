namespace SmartExpenseTracker.Api.Entities;

public class Expense
{
    public int Id { get; set; }

    public Guid UserId { get; set; }

    public int CategoryId { get; set; }

    public Category Category { get; set; } = default!;

    public decimal Amount { get; set; }

    public string Description { get; set; } = string.Empty;
    public string? Merchant { get; set; }

    public DateOnly Date { get; set; }

    public bool IsAutoCategorized { get; set; } = true;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;


}