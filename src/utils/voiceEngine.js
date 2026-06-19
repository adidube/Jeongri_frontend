// Voice translation mapping rules
const translationRules = [
  // Multi-word engineering variables
  { pattern: /\bheat transfer coefficient\b/gi, replacement: "h" },
  { pattern: /\bthermal conductivity\b/gi, replacement: "k" },
  { pattern: /\breynolds number\b/gi, replacement: "Re" },
  { pattern: /\bnusselt number\b/gi, replacement: "Nu" },
  { pattern: /\bprandtl number\b/gi, replacement: "Pr" },
  { pattern: /\bschmidt number\b/gi, replacement: "Sc" },
  { pattern: /\bpeclet number\b/gi, replacement: "Pe" },
  { pattern: /\bfriction factor\b/gi, replacement: "f" },
  { pattern: /\bvolumetric flow rate\b/gi, replacement: "Q" },
  { pattern: /\bmass flow rate\b/gi, replacement: "ṁ" },
  
  // Single-word engineering variables
  { pattern: /\bdensity\b/gi, replacement: "ρ" },
  { pattern: /\bviscosity\b/gi, replacement: "μ" },
  { pattern: /\bvelocity\b/gi, replacement: "v" },
  { pattern: /\bdiameter\b/gi, replacement: "d" },
  { pattern: /\bpressure\b/gi, replacement: "P" },
  { pattern: /\btemperature\b/gi, replacement: "T" },
  { pattern: /\barea\b/gi, replacement: "A" },
  { pattern: /\blength\b/gi, replacement: "L" },
  { pattern: /\bdelta p\b/gi, replacement: "ΔP" },
  { pattern: /\bdelta t\b/gi, replacement: "ΔT" },
  
  // Units (Long-form to short scientific symbols)
  { pattern: /\bwatt per meter square kelvin\b/gi, replacement: "W/m²·K" },
  { pattern: /\bwatt per square meter kelvin\b/gi, replacement: "W/m²·K" },
  { pattern: /\bwatt per meter kelvin\b/gi, replacement: "W/m·K" },
  { pattern: /\bkilogram per cubic meter\b/gi, replacement: "kg/m³" },
  { pattern: /\bkilogram per meter cube\b/gi, replacement: "kg/m³" },
  { pattern: /\bpascal second\b/gi, replacement: "Pa·s" },
  { pattern: /\bmeter per second\b/gi, replacement: "m/s" },
  { pattern: /\bdegree celsius\b/gi, replacement: "°C" },
  { pattern: /\bkelvin\b/gi, replacement: "K" },
  { pattern: /\bkilopascals?\b/gi, replacement: "kPa" },
  { pattern: /\bkilopascal\b/gi, replacement: "kPa" },
  { pattern: /\bpascals?\b/gi, replacement: "Pa" },
  { pattern: /\bbars?\b/gi, replacement: "bar" },
  { pattern: /\batmosphere\b/gi, replacement: "atm" },
  { pattern: /\bkilograms?\b/gi, replacement: "kg" },
  { pattern: /\bgrams?\b/gi, replacement: "g" },
  { pattern: /\bmeters?\b/gi, replacement: "m" },
  { pattern: /\bcentimeters?\b/gi, replacement: "cm" },
  { pattern: /\bmillimeters?\b/gi, replacement: "mm" },
  { pattern: /\blitres? per minute\b/gi, replacement: "LPM" },
  { pattern: /\bliters? per minute\b/gi, replacement: "LPM" },
  { pattern: /\bcubic meters? per hour\b/gi, replacement: "m³/hr" },
  { pattern: /\bcubic meter per hour\b/gi, replacement: "m³/hr" },

  // Math operators and exponents
  { pattern: /\bequals\b/gi, replacement: "=" },
  { pattern: /\bis equal to\b/gi, replacement: "=" },
  { pattern: /\bplus\b/gi, replacement: "+" },
  { pattern: /\bminus\b/gi, replacement: "-" },
  { pattern: /\btimes\b/gi, replacement: "*" },
  { pattern: /\bdivided by\b/gi, replacement: "/" },
  { pattern: /\bsquare\b/gi, replacement: "²" },
  { pattern: /\bcube\b/gi, replacement: "³" },
  { pattern: /\bcubic\b/gi, replacement: "³" },
  
  // Basic digits spellout
  { pattern: /\bzero\b/gi, replacement: "0" },
  { pattern: /\bone\b/gi, replacement: "1" },
  { pattern: /\btwo\b/gi, replacement: "2" },
  { pattern: /\bthree\b/gi, replacement: "3" },
  { pattern: /\bfour\b/gi, replacement: "4" },
  { pattern: /\bfive\b/gi, replacement: "5" },
  { pattern: /\bsix\b/gi, replacement: "6" },
  { pattern: /\bseven\b/gi, replacement: "7" },
  { pattern: /\beight\b/gi, replacement: "8" },
  { pattern: /\bnine\b/gi, replacement: "9" },
  { pattern: /\bten\b/gi, replacement: "10" }
];

/**
 * Translates spoken transcripts into scientific engineering notation.
 * E.g., "density equals one thousand kilogram per meter cube" -> "ρ = 1000 kg/m³"
 * @param {string} text 
 * @returns {string}
 */
export function parseVoiceToEngineering(text) {
  if (!text) return "";
  let parsed = text;
  
  // Apply translation rules sequentially
  for (const rule of translationRules) {
    parsed = parsed.replace(rule.pattern, rule.replacement);
  }
  
  // Clean up potential formatting oddities
  parsed = parsed
    .replace(/\s*=\s*/g, " = ")
    .replace(/\s*\+\s*/g, " + ")
    .replace(/\s*-\s*/g, " - ")
    .replace(/\s*\*\s*/g, "·")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " "); // collapse double spaces
    
  return parsed.trim();
}
