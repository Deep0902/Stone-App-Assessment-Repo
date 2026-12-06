namespace CounterQuote.Api.Models;

// The rates a shop charges. Kept here so the price list lives in one place
// on the server and the frontend just reads it.
public class Pricing
{
    // $ per square foot of material.
    public Dictionary<string, double> Materials { get; set; } = new()
    {
        ["Granite"] = 55,
        ["Quartz"] = 70,
        ["Marble"] = 90,
    };

    // $ per linear foot of finished edge.
    public Dictionary<string, double> Edges { get; set; } = new()
    {
        ["Eased"] = 0,
        ["Bevel"] = 10,
        ["Bullnose"] = 15,
        ["Ogee"] = 20,
    };

    // $ per sink cut-out.
    public double SinkCutout { get; set; } = 125;
}
