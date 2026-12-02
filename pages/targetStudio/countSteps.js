// Turns env COUNT into a number for the step-by-step pages (Maestro cannot repeat a variable number of times).
output.tsSteps = parseInt(COUNT, 10) || 0;
