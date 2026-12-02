// Sets output.visualCheckName for a screenshot that stands in for a check Maestro cannot make
// (the MEASUREMENT menu and the grid overlay expose nothing to accessibility on app 5.4.5).
// Name: <flow>_check<n>_<LABEL>, e.g. "LONGSHOT-135_check2_Group_W_H_OFF"; n counts up within a flow.
output.visualCheckCount = (output.visualCheckCount || 0) + 1;
var flow = (typeof MAESTRO_FILENAME !== 'undefined') ? String(MAESTRO_FILENAME).split('_')[0] : 'flow';
var label = String(LABEL).replace(/[^A-Za-z0-9.]+/g, '_').replace(/^_+|_+$/g, '');
output.visualCheckName = flow + '_check' + output.visualCheckCount + '_' + label;
