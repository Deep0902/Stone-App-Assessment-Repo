using System.ComponentModel.DataAnnotations;

namespace CounterQuote.Api.Models;

public class Job
{
    public int Id { get; set; }

    [Required]
    public string CustomerName { get; set; } = "";

    public string Material { get; set; } = "Granite";

    // --- The counter ---
    // A simple rectangle. Kept as plain columns so validation attributes work
    // and the data is easy to read in the database.

    // Dimensions in inches. Limits are realistic for a single slab run.
    [Range(1, 144, ErrorMessage = "Width must be between 1 and 144 inches.")]
    public double Width { get; set; } = 72;

    [Range(1, 60, ErrorMessage = "Depth must be between 1 and 60 inches.")]
    public double Depth { get; set; } = 25;

    public string Edge { get; set; } = "Eased";

    [Range(0, 10, ErrorMessage = "Sinks must be between 0 and 10.")]
    public int Sinks { get; set; }

    // The price worked out from the options above.
    public double Price { get; set; }

    public DateTime CreatedDate { get; set; }
}
