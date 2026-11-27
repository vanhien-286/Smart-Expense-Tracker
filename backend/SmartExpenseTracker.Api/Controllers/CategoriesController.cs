using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartExpenseTracker.Api.Data;
using SmartExpenseTracker.Api.Dtops;
using SmartExpenseTracker.Api.Dtos;
using SmartExpenseTracker.Api.Entities;
using SmartExpenseTracker.Api.Extensions;
namespace SmartExpenseTracker.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/categories")]
public class CategoriesController(AppDbContext context) : ControllerBase
{
   private Guid UserId => User.GetUserId();

   [HttpGet]
   public async Task<ActionResult<List<CategoryDto>>> GetAll()
   {
      var uid = UserId;
      return await context.Categories.AsNoTracking()
            .Where(c => c.UserId == null || c.UserId == uid)
            .OrderBy(c => c.UserId == null ? 0 : 1)
            .ThenBy(c => c.Id)
            .Select(c => new CategoryDto(c.Id, c.Name, c.Icon, c.Color, c.UserId == null))
            .ToListAsync();
   }

   [HttpPost]
   public async Task<ActionResult<CategoryDto>> Create(CategoryRequest req)
   {
      var uid = UserId;
      var name = req.Name.Trim();

      var exists = await context.Categories.AnyAsync(
         c => c.Name == name && (c.UserId == null || c.UserId == uid));
      if (exists) return Conflict(new { message = "tên danh mục đã tồn tại" });

      var category = new Category
      {
         Name = name,
         Icon = string.IsNullOrWhiteSpace(req.Icon) ? "💰" : req.Icon.Trim(),
         Color = req.Color ?? "#6366f1",
         UserId = uid
      };
      context.Categories.Add(category);
      await context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetAll), new CategoryDto(
         category.Id, category.Name, category.Icon, category.Color, false
      ));
   }

   [HttpPut("{id:int}")]

   public async Task<ActionResult<CategoryDto>> UpdateCategory(int id, CategoryRequest req)
   {
      var uid = UserId;
      var category = await context.Categories
         .FirstOrDefaultAsync(c => c.Id == id && (c.UserId == null || c.UserId == uid));

      if (category is null) return NotFound();
      if (category.UserId is null)
         return StatusCode(403, new { message = "không thể sửa danh mục hệ thống" });

      var name = req.Name.Trim();
      var duplicate = await context.Categories.AnyAsync(
         c => c.Id != id && c.Name == name && (c.UserId == null || c.UserId == uid)
      );
      if (duplicate) return Conflict(new { message = "tên danh mục đã tồn tại " });


      category.Name = name;
      if (!string.IsNullOrWhiteSpace(req.Icon)) category.Icon = req.Icon.Trim();
      if (req.Color is not null) category.Color = req.Color;
      await context.SaveChangesAsync();

      return new CategoryDto(category.Id, category.Name, category.Icon, category.Color, false);
   }

   [HttpDelete]
   [HttpDelete("{id:int}")]
   public async Task<ActionResult> DeleteCategory(int id)
   {
      var uid = UserId;
      var category = await context.Categories
         .FirstOrDefaultAsync(c => c.Id == id && (c.UserId == null || c.UserId == uid));

      if (category is null) return NotFound();
      if (category.UserId is null) return StatusCode(403, new { massaage = "Không thể xóa danh mục hệ thống" });

      var inUse = await context.Expenses.AnyAsync(e => e.CategoryId == id)
                  || await context.Budgets.AnyAsync(b => b.CategoryId == id);

      if (inUse) return Conflict(new { message = " danh mục đang được dùng trong chi tiêu hoặc ngân sách" });

      context.Categories.Remove(category);
      await context.SaveChangesAsync();
      return NoContent();
   }


}