export const PRELOADED_FORMULAS = [
  // Fluid Mechanics
  {
    title: "Reynolds Number",
    formula: "Re = \\frac{\\rho v d}{\\mu}",
    discipline: "Fluid Mechanics",
    description: "Determines whether fluid flow is laminar or turbulent. Values < 2100 imply laminar flow, and > 4000 imply turbulent flow in pipes.",
    variables: "Re = Reynolds Number (dimensionless), ρ = fluid density (kg/m³), v = velocity (m/s), d = pipe diameter (m), μ = dynamic viscosity (Pa·s)"
  },
  {
    title: "Bernoulli's Equation",
    formula: "\\frac{P_1}{\\rho g} + \\frac{v_1^2}{2g} + z_1 = \\frac{P_2}{\\rho g} + \\frac{v_2^2}{2g} + z_2 + h_f",
    discipline: "Fluid Mechanics",
    description: "Describes the conservation of energy for flowing fluids in a pipe, including frictional head loss.",
    variables: "P = pressure (Pa), ρ = density (kg/m³), v = velocity (m/s), g = gravity (9.81 m/s²), z = elevation (m), h_f = head loss (m)"
  },
  {
    title: "Fanning Friction Head Loss",
    formula: "h_f = \\frac{4 f L v^2}{2 g d}",
    discipline: "Fluid Mechanics",
    description: "Calculates energy losses due to friction in a straight pipe of length L.",
    variables: "h_f = head loss (m), f = Fanning friction factor (dimensionless), L = pipe length (m), v = velocity (m/s), d = diameter (m)"
  },
  {
    title: "Hagen-Poiseuille Equation",
    formula: "\\Delta P = \\frac{32 \\mu v L}{D^2}",
    discipline: "Fluid Mechanics",
    description: "Calculates pressure drop in a laminar, incompressible fluid flowing through a horizontal cylindrical pipe.",
    variables: "ΔP = pressure drop (Pa), μ = viscosity (Pa·s), v = mean velocity (m/s), L = pipe length (m), D = pipe diameter (m)"
  },

  // Heat Transfer
  {
    title: "Fourier's Law of Heat Conduction",
    formula: "q = -k A \\frac{dT}{dx}",
    discipline: "Heat Transfer",
    description: "Defines the rate of heat transfer through material conduction, where rate is proportional to temperature gradient.",
    variables: "q = heat flow rate (W), k = thermal conductivity (W/m·K), A = heat transfer area (m²), dT/dx = temperature gradient (K/m)"
  },
  {
    title: "Newton's Law of Cooling",
    formula: "q = h A (T_s - T_\\infty)",
    discipline: "Heat Transfer",
    description: "Governs heat transfer between a solid surface and a surrounding moving fluid via convection.",
    variables: "q = heat flow (W), h = heat transfer coefficient (W/m²·K), A = area (m²), T_s = surface temp (K), T_∞ = fluid temp (K)"
  },
  {
    title: "Stefan-Boltzmann Law",
    formula: "E = \\epsilon \\sigma A T^4",
    discipline: "Heat Transfer",
    description: "Determines the total thermal energy radiated per unit surface area of a body per unit time.",
    variables: "E = emissive power (W), ε = emissivity (dimensionless), σ = Stefan-Boltzmann constant (5.67e-8 W/m²·K⁴), T = absolute temp (K)"
  },
  {
    title: "Logarithmic Mean Temperature Difference (LMTD)",
    formula: "\\Delta T_{lm} = \\frac{\\Delta T_1 - \\Delta T_2}{\\ln(\\Delta T_1 / \\Delta T_2)}",
    discipline: "Heat Transfer",
    description: "Used to determine the temperature driving force for heat transfer in flow systems (like heat exchangers).",
    variables: "ΔT_lm = log-mean temperature difference (K), ΔT_1, ΔT_2 = temperature differences at the two ends of the exchanger (K)"
  },
  {
    title: "Nusselt Number",
    formula: "Nu = \\frac{h D}{k}",
    discipline: "Heat Transfer",
    description: "Dimensionless ratio of convective to conductive heat transfer across a boundary.",
    variables: "Nu = Nusselt Number (dimensionless), h = heat transfer coefficient (W/m²·K), D = characteristic length (m), k = thermal conductivity (W/m·K)"
  },

  // Mass Transfer
  {
    title: "Fick's First Law of Diffusion",
    formula: "J_A = -D_{AB} \\frac{dC_A}{dx}",
    discipline: "Mass Transfer",
    description: "Describes molecular diffusion under steady-state concentration gradients.",
    variables: "J_A = diffusion flux (mol/m²·s), D_AB = diffusion coefficient (m²/s), dC_A/dx = concentration gradient (mol/m⁴)"
  },
  {
    title: "Mass Transfer Coefficient Equation",
    formula: "N_A = k_c (C_{A,s} - C_{A,\\infty})",
    discipline: "Mass Transfer",
    description: "Models convective mass transfer from a surface into a bulk fluid phase.",
    variables: "N_A = mass flux (mol/m²·s), k_c = mass transfer coefficient (m/s), C = concentration (mol/m³)"
  },
  {
    title: "Raoult's Law",
    formula: "y_i P = x_i P_i^{sat}",
    discipline: "Mass Transfer",
    description: "Models vapor-liquid equilibrium (VLE) for ideal liquid mixtures under low-pressure assumptions.",
    variables: "y_i = vapor mole fraction, P = total pressure (Pa), x_i = liquid mole fraction, P_i^sat = vapor pressure of pure component (Pa)"
  },
  {
    title: "Henry's Law",
    formula: "p_i = H x_i",
    discipline: "Mass Transfer",
    description: "States that the amount of dissolved gas in a liquid is proportional to its partial pressure above the liquid.",
    variables: "p_i = partial pressure (Pa), H = Henry's law constant (Pa), x_i = mole fraction of solute in liquid"
  },
  {
    title: "McCabe-Thiele Rectifying Operating Line",
    formula: "y = \\frac{R}{R+1} x + \\frac{x_D}{R+1}",
    discipline: "Mass Transfer",
    description: "Determines the operating line in the rectifying section of a fractionating distillation column.",
    variables: "y = vapor phase mole fraction, x = liquid phase mole fraction, R = reflux ratio, x_D = distillate composition"
  },

  // Thermodynamics
  {
    title: "First Law of Thermodynamics",
    formula: "dU = dQ - dW",
    discipline: "Thermodynamics",
    description: "Defines the conservation of energy, where change in internal energy equals heat added minus work done.",
    variables: "dU = change in internal energy (J), dQ = differential heat added (J), dW = work done by the system (J)"
  },
  {
    title: "Entropy Change of Ideal Gas",
    formula: "\\Delta S = C_p \\ln\\left(\\frac{T_2}{T_1}\\right) - R \\ln\\left(\\frac{P_2}{P_1}\\right)",
    discipline: "Thermodynamics",
    description: "Calculates entropy change between two thermodynamic states for an ideal gas.",
    variables: "ΔS = entropy change (J/mol·K), Cp = heat capacity (J/mol·K), R = gas constant (8.314 J/mol·K), T = temperature (K), P = pressure (Pa)"
  },
  {
    title: "Gibbs Phase Rule",
    formula: "F = C - P + 2",
    discipline: "Thermodynamics",
    description: "Predicts the number of degrees of freedom in a multi-component system at thermodynamic equilibrium.",
    variables: "F = degrees of freedom, C = number of chemical components, P = number of phases present"
  },
  {
    title: "Clausius-Clapeyron Equation",
    formula: "\\ln\\left(\\frac{P_2}{P_1}\\right) = -\\frac{\\Delta H_{vap}}{R} \\left(\\frac{1}{T_2} - \\frac{1}{T_1}\\right)",
    discipline: "Thermodynamics",
    description: "Relates vapor pressure of a substance to temperature given its enthalpy of vaporization.",
    variables: "P = vapor pressure (Pa), ΔH_vap = heat of vaporization (J/mol), R = gas constant, T = absolute temperature (K)"
  },

  // Chemical Reaction Engineering (CRE)
  {
    title: "Arrhenius Equation",
    formula: "k = A e^{-\\frac{E_a}{R T}}",
    discipline: "Chemical Reaction Engineering (CRE)",
    description: "Represents the temperature dependence of chemical reaction rate constants.",
    variables: "k = reaction rate constant, A = pre-exponential factor, Ea = activation energy (J/mol), R = gas constant, T = temperature (K)"
  },
  {
    title: "Performance Equation for Batch Reactor",
    formula: "t = C_{A0} \\int_{0}^{X_A} \\frac{dX_A}{-r_A}",
    discipline: "Chemical Reaction Engineering (CRE)",
    description: "Determines the reaction time required to achieve conversion X_A in a batch reactor.",
    variables: "t = reaction time (s), C_A0 = initial reactant concentration (mol/m³), X_A = conversion, -r_A = rate of reaction (mol/m³·s)"
  },
  {
    title: "Performance Equation for CSTR",
    formula: "\\tau = \\frac{C_{A0} X_A}{-r_A}",
    discipline: "Chemical Reaction Engineering (CRE)",
    description: "Calculates space time needed for a continuous stirred-tank reactor to reach conversion X_A.",
    variables: "τ = space time (s), C_A0 = feed concentration (mol/m³), X_A = exit conversion, -r_A = reaction rate at exit (mol/m³·s)"
  },
  {
    title: "Performance Equation for PFR",
    formula: "\\tau = C_{A0} \\int_{0}^{X_A} \\frac{dX_A}{-r_A}",
    discipline: "Chemical Reaction Engineering (CRE)",
    description: "Determines space time for a plug flow reactor, where reactant concentration varies continuously along the length.",
    variables: "τ = space time (s), C_A0 = inlet concentration, X_A = target conversion, -r_A = reaction rate expression"
  },

  // Mechanical Operations
  {
    title: "Blake-Kozeny Packed Bed Equation",
    formula: "\\Delta P = \\frac{150 \\mu v L (1-\\epsilon)^2}{D_p^2 \\epsilon^3}",
    discipline: "Mechanical Operations",
    description: "Calculates fluid pressure drop through packed beds of spheres under laminar flow conditions.",
    variables: "ΔP = pressure drop (Pa), μ = viscosity (Pa·s), v = superficial velocity (m/s), L = bed height (m), D_p = particle diameter (m), ε = bed porosity"
  },
  {
    title: "Burke-Plummer Packed Bed Equation",
    formula: "\\Delta P = \\frac{1.75 \\rho v^2 L (1-\\epsilon)}{D_p \\epsilon^3}",
    discipline: "Mechanical Operations",
    description: "Calculates pressure drop through packed beds under fully turbulent flow conditions.",
    variables: "ΔP = pressure drop (Pa), ρ = fluid density (kg/m³), v = superficial velocity (m/s), L = bed height (m), D_p = particle size (m), ε = porosity"
  },
  {
    title: "Stokes' Law (Terminal Velocity)",
    formula: "v_t = \\frac{g d_p^2 (\\rho_p - \\rho)}{18 \\mu}",
    discipline: "Mechanical Operations",
    description: "Calculates terminal settling velocity of small spherical particles falling through viscous fluids.",
    variables: "v_t = terminal velocity (m/s), g = gravitational acceleration (9.81 m/s²), d_p = particle diameter (m), ρ_p = particle density, ρ = fluid density, μ = fluid viscosity"
  },
  {
    title: "Rittinger's Law",
    formula: "E = K_R \\left(\\frac{1}{D_{sb}} - \\frac{1}{D_{sa}}\\right)",
    discipline: "Mechanical Operations",
    description: "States energy required for crushing is proportional to new surface area created.",
    variables: "E = work energy (J/kg), K_R = Rittinger's constant, D_sa = feed size (m), D_sb = product size (m)"
  },
  {
    title: "Kick's Law",
    formula: "E = K_K \\ln\\left(\\frac{D_{sa}}{D_{sb}}\\right)",
    discipline: "Mechanical Operations",
    description: "States crushing energy is proportional to the ratio of dimensions of feed and product.",
    variables: "E = work energy (J/kg), K_K = Kick's constant, D_sa = inlet size, D_sb = outlet size"
  },
  {
    title: "Bond's Law & Work Index",
    formula: "E = 10 W_i \\left(\\frac{1}{\\sqrt{P_{80}}} - \\frac{1}{\\sqrt{F_{80}}}\\right)",
    discipline: "Mechanical Operations",
    description: "Standard model used to size commercial grinding mills using the 80% passing size criteria.",
    variables: "E = power required (kWh/ton), W_i = Bond Work Index, F_80 = 80% feed passing size (μm), P_80 = 80% product passing size (μm)"
  },

  // Process Control
  {
    title: "PID Controller Transfer Function",
    formula: "G_c(s) = K_c \\left(1 + \\frac{1}{\\tau_I s} + \\tau_D s\\right)",
    discipline: "Process Control",
    description: "Mathematical control law combining Proportional, Integral, and Derivative modes for feedback correction.",
    variables: "G_c(s) = controller transfer function, K_c = controller gain, τ_I = reset time (s), τ_D = derivative rate time (s), s = Laplace operator"
  },
  {
    title: "First-Order Transfer Function",
    formula: "G(s) = \\frac{K_p}{\\tau_p s + 1}",
    discipline: "Process Control",
    description: "Standard dynamic model representing systems with one storage capacity and resistance.",
    variables: "G(s) = process transfer function, K_p = process static gain, τ_p = process time constant (s)"
  },
  {
    title: "Second-Order Transfer Function",
    formula: "G(s) = \\frac{K_p}{\\tau^2 s^2 + 2 \\zeta \\tau s + 1}",
    discipline: "Process Control",
    description: "Governs oscillatory systems with two capacities, yielding underdamped, critically damped, or overdamped behaviors.",
    variables: "G(s) = transfer function, K_p = process gain, τ = natural period of oscillation, ζ = damping ratio"
  },

  // Mathematics
  {
    title: "First-Order ODE Integrating Factor",
    formula: "I(x) = e^{\\int P(x) dx}",
    discipline: "Mathematics",
    description: "Used to solve linear ordinary differential equations of the form y' + P(x)y = Q(x).",
    variables: "I(x) = integrating factor, P(x) = coefficient function of y"
  },
  {
    title: "Laplace Transform of Exponential function",
    formula: "\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s-a}",
    discipline: "Mathematics",
    description: "Converts time domain exponentials into algebraic representations in the complex s-plane.",
    variables: "s = complex frequency variable, a = exponential rate constant"
  },
  {
    title: "Simpson's 1/3 Rule",
    formula: "I \\approx \\frac{h}{3} \\left[ y_0 + 4(y_1 + y_3 + ... + y_{n-1}) + 2(y_2 + y_4 + ... + y_{n-2}) + y_n \\right]",
    discipline: "Mathematics",
    description: "A numerical integration technique using quadratic interpolating polynomials across intervals.",
    variables: "I = approximated integral value, h = step size, y = function evaluations, n = number of intervals (must be even)"
  },
  {
    title: "Trapezoidal Rule",
    formula: "I \\approx \\frac{h}{2} \\left[ y_0 + 2(y_1 + y_2 + ... + y_{n-1}) + y_n \\right]",
    discipline: "Mathematics",
    description: "Approximates numerical integrals under a curve by dividing the area into linear trapezoids.",
    variables: "I = approximate integral, h = step size, y = function heights, n = number of intervals"
  }
];
