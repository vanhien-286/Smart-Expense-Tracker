namespace SmartExpenseTracker.Api.Entities;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = default!;
    public string Icon { get; set; } = "💰";
    public string Color { get; set; } = "#6366f1";

    // null = danh mục hệ thống dùng chung, có giá trị = danh mục riêng của user
    public Guid? UserId { get; set; }
}