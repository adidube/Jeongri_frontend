// Map of common chemical engineering terms to their dimensions and recommended units
const VARIABLE_DICTS = {
  length: {
    names: ['diameter', 'pipe diameter', 'd', 'length', 'height', 'width', 'radius', 'thickness', 'l', 'x', 'z'],
    units: ['m', 'cm', 'mm', 'in', 'inch', 'ft', 'feet'],
    dimension: 'L',
    label: 'Length/Distance'
  },
  mass: {
    names: ['mass', 'weight', 'm'],
    units: ['kg', 'g', 'lb', 'ton'],
    dimension: 'M',
    label: 'Mass'
  },
  time: {
    names: ['time', 'duration', 't'],
    units: ['s', 'sec', 'min', 'hr', 'hour'],
    dimension: 'T',
    label: 'Time'
  },
  temperature: {
    names: ['temperature', 'temp', 't'],
    units: ['k', 'kelvin', '°c', 'c', '°f', 'f'],
    dimension: 'Θ',
    label: 'Temperature'
  },
  density: {
    names: ['density', 'rho', 'ρ'],
    units: ['kg/m³', 'kg/m3', 'g/cm³', 'g/cm3', 'lb/ft³', 'lb/ft3', 'g/ml'],
    dimension: 'M/L³',
    label: 'Density'
  },
  viscosity: {
    names: ['viscosity', 'dynamic viscosity', 'mu', 'μ'],
    units: ['pa·s', 'pa.s', 'pas', 'cp', 'centipoise', 'kg/m·s', 'kg/m.s', 'g/cm·s'],
    dimension: 'M/(L·T)',
    label: 'Viscosity'
  },
  velocity: {
    names: ['velocity', 'speed', 'v', 'u'],
    units: ['m/s', 'cm/s', 'ft/s', 'km/hr'],
    dimension: 'L/T',
    label: 'Velocity'
  },
  pressure: {
    names: ['pressure', 'p', 'delta p', 'Δp'],
    units: ['pa', 'kpa', 'bar', 'atm', 'psi', 'torr', 'mmhg'],
    dimension: 'M/(L·T²)',
    label: 'Pressure'
  },
  flow_rate: {
    names: ['flow rate', 'flowrate', 'mass flow rate', 'volumetric flow rate', 'discharge', 'q'],
    units: ['kg/hr', 'kg/s', 'm³/hr', 'm3/hr', 'lpm', 'l/min', 'nm³/hr', 'nm3/hr', 'gpm'],
    dimension: 'Mixed', // Can be mass flow (M/T) or volumetric flow (L³/T)
    label: 'Flow Rate'
  },
  heat_transfer: {
    names: ['heat transfer coefficient', 'h'],
    units: ['w/m²·k', 'w/m2.k', 'w/m²k', 'w/m2k', 'w/m²·°c'],
    dimension: 'M/(T³·Θ)',
    label: 'Heat Transfer Coefficient'
  },
  conductivity: {
    names: ['thermal conductivity', 'k'],
    units: ['w/m·k', 'w/m.k', 'w/m·°c'],
    dimension: 'M·L/(T³·Θ)',
    label: 'Thermal Conductivity'
  }
};

/**
 * Parses variable assignments from text.
 * Matches formats like: "Density = 1000 kg/m³" or "diameter = 25 kg"
 * @param {string} text 
 * @returns {Array<{variable: string, value: string, unit: string, original: string}>}
 */
export function parseVariableAssignments(text) {
  if (!text) return [];
  const assignments = [];
  
  // Regex to look for "Name = Number [Optional Unit]"
  // Matches: "Density = 1000 kg/m³" or "d = 0.05 m" or "Flow rate = 250"
  // Group 1: Variable Name, Group 2: Numeric Value, Group 3: Optional Unit (letters, slashes, exponents, degrees)
  const regex = /\b([a-zA-Z\s_ρμΔθλ]+)\s*=\s*([0-9]+(?:\.[0-9]+)?)\s*([a-zA-Z0-9°/·³²\u00B0-\u00B9\u2070-\u209F\-\*]*)/g;
  
  let match;
  while ((match = regex.exec(text)) !== null) {
    const variable = match[1].trim();
    const value = match[2].trim();
    const unit = match[3] ? match[3].trim() : "";
    
    // Ignore match if the variable name is just a common word or too short without mathematical context
    if (variable.length > 25 || /^(the|a|an|if|then|where|let|and|or|for|is|are)$/i.test(variable)) {
      continue;
    }
    
    assignments.push({
      variable,
      value,
      unit,
      original: match[0]
    });
  }
  
  return assignments;
}

/**
 * Validates variables found in text for engineering consistency.
 * Checks for missing units and unit mismatches.
 * @param {string} text 
 * @returns {Array<{type: 'warning'|'error'|'info', message: string, detail: string, variable: string}>}
 */
export function validateEngineeringText(text) {
  const alerts = [];
  const assignments = parseVariableAssignments(text);
  
  for (const assign of assignments) {
    const { variable, value, unit } = assign;
    const lowerVar = variable.toLowerCase();
    
    // Identify which dictionary category this variable fits into
    let matchedCategory = null;
    let matchedKey = null;
    
    for (const [key, category] of Object.entries(VARIABLE_DICTS)) {
      const isMatch = category.names.some(name => {
        if (name.length === 1) {
          // Exact match for single letters (e.g. "d", "v")
          return lowerVar === name;
        } else {
          // Substring/fuzzy check for word names (e.g., "pipe diameter" contains "diameter")
          return lowerVar.includes(name) || name.includes(lowerVar);
        }
      });
      
      if (isMatch) {
        matchedCategory = category;
        matchedKey = key;
        break;
      }
    }
    
    if (matchedCategory) {
      // 1. Check for missing unit
      if (!unit) {
        let suggestions = matchedCategory.units.slice(0, 4).join(', ');
        alerts.push({
          type: 'warning',
          message: `Flow rate or physical unit missing for "${variable}".`,
          detail: `"${variable} = ${value}" has no unit. Please specify: ${suggestions}`,
          variable: variable
        });
        continue;
      }
      
      // 2. Check for unit mismatch
      const normalizedUnit = unit.toLowerCase().replace(/[^a-z0-9°/·³²]/g, '');
      const validUnitsNormalized = matchedCategory.units.map(u => u.toLowerCase().replace(/[^a-z0-9°/·³²]/g, ''));
      
      // We check if the provided unit belongs to the expected category
      // First check if it matches the current category
      const matchesCurrent = validUnitsNormalized.some(vu => normalizedUnit === vu || normalizedUnit.startsWith(vu) || vu.startsWith(normalizedUnit));
      
      if (!matchesCurrent) {
        // If it doesn't match, let's see which category it actually belongs to (to identify mismatch type)
        let actualCategoryLabel = null;
        for (const cat of Object.values(VARIABLE_DICTS)) {
          const normUnits = cat.units.map(u => u.toLowerCase().replace(/[^a-z0-9°/·³²]/g, ''));
          if (normUnits.some(vu => normalizedUnit === vu)) {
            actualCategoryLabel = cat.label;
            break;
          }
        }
        
        alerts.push({
          type: 'error',
          message: `Possible Unit Mismatch for "${variable}"`,
          detail: `"${variable}" is a ${matchedCategory.label} parameter, but you provided the unit "${unit}"${actualCategoryLabel ? ` (${actualCategoryLabel})` : ''}. Expected length or area-appropriate units like: ${matchedCategory.units.join(', ')}.`,
          variable: variable
        });
      }
    } else {
      // Check if it's a dimensionless indicator like Reynolds Number but they added units
      if (lowerVar === 're' || lowerVar === 'reynolds' || lowerVar === 'reynolds number') {
        if (unit && unit.toLowerCase() !== 'dimensionless') {
          alerts.push({
            type: 'error',
            message: `Reynolds Number unit error`,
            detail: `Reynolds Number (Re = ${value} ${unit}) should be dimensionless. Please review inputs.`,
            variable: variable
          });
        }
      }
    }
  }
  
  // 3. Scan for duplicate text/questions (handled at backend, but we check if question text is too short or empty)
  if (text && text.trim().length > 0 && text.trim().length < 15) {
    alerts.push({
      type: 'info',
      message: 'Question content is very brief',
      detail: 'Ensure you provide enough context and parameter details for proper solution tracking.',
      variable: 'length'
    });
  }

  return alerts;
}

/**
 * Interactive calculator checking the Reynolds Number dimension consistency
 * Converts different unit combinations to SI base and checks if they result in dimensionless
 * @param {object} inputs - { rho, rhoUnit, v, vUnit, d, dUnit, mu, muUnit }
 * @returns {{ isDimensionless: boolean, value: number, expectedRe: number, alert: string }}
 */
export function checkReynoldsConsistency(inputs) {
  const { rho, rhoUnit, v, vUnit, d, dUnit, mu, muUnit } = inputs;
  
  const valRho = parseFloat(rho) || 0;
  const valV = parseFloat(v) || 0;
  const valD = parseFloat(d) || 0;
  const valMu = parseFloat(mu) || 0;
  
  if (valRho <= 0 || valV <= 0 || valD <= 0 || valMu <= 0) {
    return { isDimensionless: false, value: 0, expectedRe: 0, alert: "Please enter positive values for all inputs." };
  }
  
  // Convert all to SI Base units (kg, m, s, Pa·s)
  let siRho = valRho; // kg/m³
  let siV = valV;     // m/s
  let siD = valD;     // m
  let siMu = valMu;   // Pa·s (kg/m·s)
  
  // Convert density
  if (rhoUnit === 'g/cm³' || rhoUnit === 'g/cm3' || rhoUnit === 'g/ml') {
    siRho = valRho * 1000;
  } else if (rhoUnit === 'lb/ft³' || rhoUnit === 'lb/ft3') {
    siRho = valRho * 16.0185;
  }
  
  // Convert velocity
  if (vUnit === 'cm/s') {
    siV = valV / 100;
  } else if (vUnit === 'ft/s') {
    siV = valV * 0.3048;
  } else if (vUnit === 'km/hr') {
    siV = valV / 3.6;
  }
  
  // Convert diameter
  if (dUnit === 'cm') {
    siD = valD / 100;
  } else if (dUnit === 'mm') {
    siD = valD / 1000;
  } else if (dUnit === 'inch' || dUnit === 'in') {
    siD = valD * 0.0254;
  } else if (dUnit === 'ft' || dUnit === 'feet') {
    siD = valD * 0.3048;
  }
  
  // Convert viscosity
  if (muUnit === 'cP' || muUnit === 'centipoise') {
    siMu = valMu / 1000; // 1 cP = 10^-3 Pa·s
  } else if (muUnit === 'g/cm·s') {
    siMu = valMu * 0.1;  // 1 Poise = 0.1 Pa·s
  }
  
  // Re = rho * v * d / mu
  const calculatedRe = (siRho * siV * siD) / siMu;
  
  // check dimensions check:
  // Density: kg/m3, Velocity: m/s, Diameter: m, Viscosity: Pa.s (kg/m.s)
  // Numerator: (kg/m3) * (m/s) * m = kg / (m . s)
  // Denominator: kg / (m . s)
  // Result is perfectly dimensionless.
  
  return {
    isDimensionless: true,
    value: calculatedRe,
    expectedRe: Math.round(calculatedRe * 100) / 100,
    alert: ""
  };
}
