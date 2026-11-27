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
[Route("api/expenses")]

public class ExprensesController(AppDbContext context) : ControllerBase
{
    private Guid UserId => User.GetUserId();

    private static readonly Expression<Func<Expense, ExpenseDto>> ToDto = x =>
         new ExpenseDto(
            x.Id, x.Amount, x.Description, x.Merchant, x.Date,
            x.CategoryId, x.Category.Name, x.Category.Icon, x.Category.Color,
            x.IsAutoCategorized
    );
    [HttpGet]
    public async Task<ActionResult<ExpenseListResponse>> GetAll([FromQuery] ExpenseQuery q)
    {
        var uid = UserId;
        var query = context.Expenses.AsNoTracking()
            .Where(x => x.UserId == uid);


        if (q.Month is not null && q.Year is null)
            return BadRequest(new { message = "cần truyền year khi lọc theo month" });

        if (q.Year is not null)
        {
            if (q.Year is < 2000 or > 2100 || q.Month is < 1 or > 12)
                return BadRequest(new { message = " year hoặc month không hợp lệ" });

            var from = new DateOnly(q.Year.Value, q.Month ?? 1, 1);
            var to = q.Month is null ? from.AddYears(1) : from.AddMonths(1);
            query = query.Where(x => x.Date >= from && x.Date < to);
        }

        if (q.CategoryId is not null)
        {
            var cid = q.CategoryId.Value;
            query = query.Where(x => x.CategoryId == cid);
        }

        if (!string.IsNullOrWhiteSpace(q.Search))
        {
            var s = q.Search.Trim();
            query = query.Where(x => x.Description.Contains(s) || (x.Merchant != null && x.Merchant.Contains(s)));
        }

        var page = Math.Max(q.Page, 1);
        var pageSize = Math.Clamp(q.PageSize, 1, 100);

        var totalCount = await query.CountAsync();
        var totalAmount = await query.SumAsync(x => (decimal?)x.Amount) ?? 0m;

        var items = await query
            .OrderByDescending(x => x.Date).ThenByDescending(x => x.Id)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(ToDto)
            .ToListAsync();

        return new ExpenseListResponse(items, page, pageSize, totalCount, totalAmount);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ExpenseDto>> GetById(int id)
    {
        var uid = UserId;
        var dto = await context.Expenses.AsNoTracking()
            .Where(x => x.UserId == uid && x.Id == id)
            .Select(ToDto)
            .FirstOrDefaultAsync();

        if (dto is null) return NotFound();
        return dto;
    }


    [HttpPost]
    public async Task<ActionResult<ExpenseDto>> Create(ExpenseRequest req)
    {
        var uid = UserId;
        var error = await ValidateAsync(req, uid);
        if (error is not null) return error;

        var expense = new Expense
        {
            UserId = uid,
            CategoryId = req.CategoryId,
            Amount = req.Amount,
            Description = req.Description.Trim(),
            Merchant = string.IsNullOrWhiteSpace(req.Merchant) ? null : req.Merchant.Trim(),
            Date = req.Date
        };

        context.Expenses.Add(expense);
        await context.SaveChangesAsync();

        var dto = await context.Expenses.AsNoTracking()
            .Where(x => x.Id == expense.Id).Select(ToDto).FirstAsync();

        return CreatedAtAction(nameof(GetById), new { id = expense.Id }, dto);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ExpenseDto>> Update(int id, ExpenseRequest req)
    {
        var uid = UserId;
        var expense = await context.Expenses.FirstOrDefaultAsync(x => x.Id == id && x.UserId == uid);
        if (expense is null) return NotFound();
        var error = await ValidateAsync(req, uid);
        if (error is not null) return error;

        expense.CategoryId = req.CategoryId;
        expense.Amount = req.Amount;
        expense.Description = req.Description.Trim();
        expense.Merchant = string.IsNullOrWhiteSpace(req.Merchant) ? null : req.Merchant.Trim();
        expense.Date = req.Date;
        expense.IsAutoCategorized = false;
        await context.SaveChangesAsync();
        return await context.Expenses.AsNoTracking()
            .Where(x => x.Id == id)
            .Select(ToDto)
            .FirstAsync();
    }
    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Delete(int id)
    {
        var uid = UserId;
        var expense = await context.Expenses.FirstOrDefaultAsync(x => x.Id == id && x.UserId == uid);
        if (expense is null) return NotFound();

        context.Expenses.Remove(expense);
        await context.SaveChangesAsync();
        return NoContent();
    }


    private async Task<ActionResult?> ValidateAsync(ExpenseRequest req, Guid uid)
    {
        if (req.Date.Year < 2000) return BadRequest(new { message = "ngày không hợp lệ" });

        var categoryOk = await context.Categories.AnyAsync(
            c => c.Id == req.CategoryId && (c.UserId == null || c.UserId == uid)
        );
        if (!categoryOk) return BadRequest(new { message = "danh mục không tồn tại" });
        return null;
    }
}