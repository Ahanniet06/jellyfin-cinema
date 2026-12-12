using System.Runtime.InteropServices;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;
using MediaBrowser.Controller;
using MediaBrowser.Controller.Plugins;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
[assembly: Guid("be8d6a52-4d38-4698-ace7-f238ff8b38f5")]
namespace Jellyfin.Plugin.Cinema;
public sealed class Plugin : BasePlugin<BasePluginConfiguration>
{
    public Plugin(IApplicationPaths paths, IXmlSerializer serializer) : base(paths, serializer)
    {
        var a = typeof(Plugin).Assembly;
        SetAttributes(a.Location, Path.GetDirectoryName(a.Location)!, a.GetName().Version!);
    }
    public override string Name => "Cinema";
    public override string Description => "Netflix-inspired native Jellyfin Web player.";
    public override Guid Id => new("be8d6a52-4d38-4698-ace7-f238ff8b38f5");
}
public sealed class Registrator : IPluginServiceRegistrator
{
    public void RegisterServices(IServiceCollection services, IServerApplicationHost applicationHost)
        => services.AddTransient<IStartupFilter, WebInjection>();
}
