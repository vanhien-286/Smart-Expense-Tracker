using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartExpenseTracker.Api.Data;
using SmartExpenseTracker.Api.Dtos;
using SmartExpenseTracker.Api.Entities;
using SmartExpenseTracker.Api.Extensions;
namespace SmartExpenseTracker.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/budgets")]

public class BudgetsController(AppDbContext context) : ControllerBase
{
    private Guid UserId => User.GetUserId();

    private static readonly Expression<Func<Budget, BudgetDto>> ToDto = b => new BudgetDto(
        b.Id, b.Amount, b.Month, b.Year, b.CategoryId,
        b.Category == null ? null : b.Category.Name,
        b.AlertThresholdPercent);

    private async Task<string?> GetAllocationError(
        Guid userId,
        int year,
        int month,
        int? categoryId,
        decimal amount,
        int? excludedBudgetId = null)
    {
        var monthBudgets = context.Budgets.AsNoTracking()
            .Where(b => b.UserId == userId && b.Year == year && b.Month == month);
        var categoryBudgets = monthBudgets.Where(b => b.CategoryId != null);
        if (excludedBudgetId is not null)
        {
            categoryBudgets = categoryBudgets.Where(b => b.Id != excludedBudgetId.Value);
        }

        if (categoryId is null)
        {
            var allocatedAmount = await categoryBudgets
                .SumAsync(b => (decimal?)b.Amount) ?? 0m;

            return allocatedAmount > amount
                ? "Hạn mức tổng không được thấp hơn tổng ngân sách đã phân bổ cho danh mục."
                : null;
        }

        var totalBudget = await monthBudgets
            .Where(b => b.CategoryId == null)
            .Select(b => (decimal?)b.Amount)
            .FirstOrDefaultAsync();

        if (totalBudget is null)
        {
            return "Cần đặt ngân sách tổng tháng trước khi thêm ngân sách cho danh mục.";
        }

        var otherAllocations = await categoryBudgets
            .SumAsync(b => (decimal?)b.Amount) ?? 0m;

        return otherAllocations + amount > totalBudget.Value
            ? "Tổng ngân sách danh mục vượt hạn mức tổng của tháng."
            : null;
    }

    [HttpGet]
    public async Task<ActionResult<List<BudgetDto>>> GetAll([FromQuery] int? year, [FromQuery] int? month)
    {
        var uid = UserId;
        var query = context.Budgets.AsNoTracking()
            .Where(b => b.UserId == uid);
        if (year is not null) query = query.Where(b => b.Year == year);
        if (month is not null) query = query.Where(b => b.Month == month);

        return await query
            .OrderByDescending(b => b.Year)
            .ThenByDescending(b => b.Month)
            .ThenBy(b => b.CategoryId)
            .Select(ToDto)
            .ToListAsync();
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BudgetDto>> GetById(int id)
    {
        var uid = UserId;
        var dto = await context.Budgets.AsNoTracking()
            .Where(b => b.Id == id && b.UserId == uid)
            .Select(ToDto)
            .FirstOrDefaultAsync();

        if (dto is null) return NotFound();
        return dto;
    }

    [HttpPost]
    public async Task<ActionResult<BudgetDto>> Create(BudgetCreateRequest req)
    {
        var uid = UserId;
        if (req.CategoryId is not null)
        {
            var cid = req.CategoryId.Value;
            var categoryOk = await context.Categories.AnyAsync(
                c => c.Id == cid && (c.UserId == null || c.UserId == uid)
            );
            if (!categoryOk) return BadRequest(new { message = "Danh mục không tồn tại" });
        }
        var duplicate = await context.Budgets.AnyAsync(
            b => b.UserId == uid && b.Year == req.Year && b.Month == req.Month
            && b.CategoryId == req.CategoryId
        );
        if (duplicate) return Conflict(new { message = "đã có ngân sách cho danh mục này" });

        var allocationError = await GetAllocationError(
            uid, req.Year, req.Month, req.CategoryId, req.Amount);
        if (allocationError is not null) return BadRequest(new { message = allocationError });

        var budget = new Budget
        {
            UserId = uid,
            CategoryId = req.CategoryId,
            Amount = req.Amount,
            Month = req.Month,
            Year = req.Year,
            AlertThresholdPercent = req.AlertThresholdPercent
        };
        context.Budgets.Add(budget);
        await context.SaveChangesAsync();

        var dto = await context.Budgets.AsNoTracking()
            .Where(b => b.Id == budget.Id)
            .Select(ToDto)
            .FirstAsync();

        return CreatedAtAction(nameof(GetById), new { id = budget.Id }, dto);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<BudgetDto>> Update(int id, BudgetUpdateRequest req)
    {
        var uid = UserId;
        var query = await context.Budgets.FirstOrDefaultAsync(b => b.Id == id && b.UserId == uid);

        if (query is null) return NotFound();

        var allocationError = await GetAllocationError(
            uid, query.Year, query.Month, query.CategoryId, req.Amount, query.Id);
        if (allocationError is not null) return BadRequest(new { message = allocationError });

        query.Amount = req.Amount;
        query.AlertThresholdPercent = req.AlertThresholdPercent;
        await context.SaveChangesAsync();

        return await context.Budgets.AsNoTracking()
            .Where(b => b.Id == id)
            .Select(ToDto)
            .FirstAsync();

    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Delete(int id)
    {
        var uid = UserId;
        var query = await context.Budgets.FirstOrDefaultAsync(b => b.Id == id && b.UserId == uid);

        if (query is null) return NotFound();

        if (query.CategoryId is null)
        {
            var hasCategoryBudgets = await context.Budgets.AnyAsync(
                b => b.UserId == uid
                    && b.Year == query.Year
                    && b.Month == query.Month
                    && b.CategoryId != null);
            if (hasCategoryBudgets)
            {
                return BadRequest(new
                {
                    message = "Hãy xóa các ngân sách danh mục trước khi xóa ngân sách tổng."
                });
            }
        }

        context.Budgets.Remove(query);
        await context.SaveChangesAsync();


        return NoContent();
    }




}