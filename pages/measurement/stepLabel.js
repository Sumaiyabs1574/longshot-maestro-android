// Maps the wizard step names used by the flows to the labels the app shows. Sets output.stepLabel.
var map = { 'reference point 1': 'REF 1', 'reference point 2': 'REF 2', 'point of aim': 'POA', 'confirm': 'CONFIRM' };
output.stepLabel = map[String(STEP).toLowerCase()] || STEP;
