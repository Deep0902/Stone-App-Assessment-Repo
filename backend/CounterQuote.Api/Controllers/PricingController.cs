using CounterQuote.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace CounterQuote.Api.Controllers;

[ApiController]
[Route("api/pricing")]
public class PricingController : ControllerBase
{
    // The frontend reads these rates to work out a price.
    [HttpGet]
    public Pricing Get() => new();
}
