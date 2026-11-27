using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartExpenseTracker.Api.Data;

namespace SmartExpenseTracker.Api.Controllers;

[ApiController]
[Route("api/health")]
public class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet("db")]
    public async Task<IActionResult> CheckDb()
    {
        if (!await db.Database.CanConnectAsync())
            return StatusCode(503, new { connected = false });

        return Ok(new
        {
            connected = true,
            database = db.Database.GetDbConnection().Database,
            categories = await db.Categories.CountAsync()
        });
    }
}