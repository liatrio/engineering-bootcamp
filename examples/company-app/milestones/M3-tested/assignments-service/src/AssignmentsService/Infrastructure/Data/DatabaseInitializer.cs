using AssignmentsService.Infrastructure.Configuration;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace AssignmentsService.Infrastructure.Data;

/// <summary>
/// Applies EF Core migrations once, before the app starts taking requests,
/// unless MIGRATE_ON_STARTUP is off. There is no seed data: assignments start
/// empty.
/// </summary>
/// <remarks>
/// Migrating on startup keeps a teaching app to one command. In production you
/// would run migrations as a separate, deliberate step so several replicas
/// starting at once don't race each other: the <c>migrate</c> command
/// (<see cref="MigrateAsync"/>), then instances with MIGRATE_ON_STARTUP=false.
/// </remarks>
public sealed class DatabaseInitializer(IServiceScopeFactory scopes, IOptions<ServiceOptions> options) : IHostedService
{
    public async Task StartAsync(CancellationToken cancellationToken)
    {
        if (!options.Value.MigrateOnStartup)
        {
            return;
        }

        // Hosted services are singletons; the DbContext is scoped.
        await using var scope = scopes.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AssignmentsDbContext>();
        await db.Database.MigrateAsync(cancellationToken);
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    /// <summary>
    /// The <c>migrate</c> command (<c>dotnet AssignmentsService.dll migrate</c>):
    /// apply pending migrations and return, without starting the web server.
    /// </summary>
    public static async Task MigrateAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<AssignmentsDbContext>().Database.MigrateAsync();
    }
}
