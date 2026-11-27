using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SmartExpenseTracker.Api.Entities;
using SmartExpenseTracker.Api.Identity;

namespace SmartExpenseTracker.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options)
{
    // Mỗi DbSet = một bảng nghiệp vụ
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Expense> Expenses => Set<Expense>();
    public DbSet<Budget> Budgets => Set<Budget>();
    public DbSet<CategoryRule> CategoryRules => Set<CategoryRule>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);

        b.Entity<Category>(e =>
        {
            e.Property(x => x.Name).HasMaxLength(100).IsRequired();
            e.Property(x => x.Icon).HasMaxLength(10);
            e.Property(x => x.Color).HasMaxLength(10);

            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            e.HasData(
                new Category { Id = 1, Name = "Ăn uống", Icon = "🍜", Color = "#f97316" },
                new Category { Id = 2, Name = "Di chuyển", Icon = "🚗", Color = "#3b82f6" },
                new Category { Id = 3, Name = "Mua sắm", Icon = "🛍️", Color = "#ec4899" },
                new Category { Id = 4, Name = "Hóa đơn", Icon = "🧾", Color = "#eab308" },
                new Category { Id = 5, Name = "Giải trí", Icon = "🎬", Color = "#8b5cf6" },
                new Category { Id = 6, Name = "Sức khỏe", Icon = "💊", Color = "#10b981" },
                new Category { Id = 7, Name = "Giáo dục", Icon = "📚", Color = "#06b6d4" },
                new Category { Id = 8, Name = "Khác", Icon = "📦", Color = "#6b7280" });
        });

        b.Entity<Expense>(e =>
        {
            e.Property(x => x.Amount).HasPrecision(18, 2);
            e.Property(x => x.Description).HasMaxLength(300).IsRequired();
            e.Property(x => x.Merchant).HasMaxLength(150);
            e.HasIndex(x => new { x.UserId, x.Date });

            e.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<Budget>(e =>
        {
            e.Property(x => x.Amount).HasPrecision(18, 2);
            e.HasIndex(x => new { x.UserId, x.Year, x.Month, x.CategoryId }).IsUnique();

            e.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<CategoryRule>(e =>
        {
            e.Property(x => x.Keyword).HasMaxLength(100).IsRequired();
            e.HasIndex(x => new { x.UserId, x.Keyword }).IsUnique();

            e.HasOne(x => x.Category).WithMany().HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Cascade);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => x.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });
    }
}