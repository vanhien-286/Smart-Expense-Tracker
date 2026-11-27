namespace SmartExpenseTracker.Api.Entities;

public class CategoryRule
{
    public int Id { get; set; }

    public Guid UserId { get; set; }

    public int CategoryId { get; set; }
    public Category Category { get; set; } = default!;

    public string Keyword { get; set; } = default!;
}