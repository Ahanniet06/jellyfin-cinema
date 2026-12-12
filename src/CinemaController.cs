using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace Jellyfin.Plugin.Cinema;
[ApiController]
[Route("Cinema")]
public sealed class CinemaController : ControllerBase
{
    [AllowAnonymous]
    [HttpGet("PlayerStyle")]
    [ResponseCache(NoStore=true,Location=ResponseCacheLocation.None)]
    public IActionResult PlayerStyle()
    {
        using var s=typeof(CinemaController).Assembly.GetManifestResourceStream("Cinema.player.css")!;
        using var r=new StreamReader(s);
        return Content(r.ReadToEnd(),"text/css; charset=utf-8");
    }
}
