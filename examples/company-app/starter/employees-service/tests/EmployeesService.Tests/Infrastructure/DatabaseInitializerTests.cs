using EmployeesService.Infrastructure.Configuration;
using EmployeesService.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace EmployeesService.Tests.Infrastructure;

/// <summary>
/// Unit tests for what startup does to the database. Startup_applies_every_migration
/// in EmployeesDatabaseTests covers the default against a real PostgreSQL.
/// </summary>
public sealed class DatabaseInitializerTests
{
    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Startup_leaves_the_database_alone_when_migrations_and_seeding_are_off()
    {
        // Nothing listens on port 1, so any migration or query would fail to connect.
        await using var services = new ServiceCollection()
            .AddDbContext<EmployeesDbContext>(options => options.UseNpgsql("Host=localhost;Port=1;Timeout=1"))
            .BuildServiceProvider();
        var initializer = new DatabaseInitializer(
            services.GetRequiredService<IServiceScopeFactory>(),
            Options.Create(new ServiceOptions { MigrateOnStartup = false, SeedData = false }),
            NullLogger<DatabaseInitializer>.Instance);

        var error = await Record.ExceptionAsync(() => initializer.StartAsync(Ct));

        Assert.Null(error);
    }
}
