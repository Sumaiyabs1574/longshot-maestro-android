// Screen points of the Multi-Lens View controls (LONG-1763 / LONG-1764). None of them has an accessibility
// label that we know of, so they are tapped by position. Sets output.mlPoint from env NAME, optional env ORIENT
// ('portrait' default | 'landscape') and optional env AT (the preview's centre 'x%,y%' when it is not at its
// default place: the preview's action buttons are worked out from it).
//
// TODO(measure): NOT measured on the phone yet. Worked out on 2026-11-19 from the approved Figma
// (Multi-Lens View, node 62896-78383, 402 x 874 frames) for SM-A135F (1080 x 2408, 2.625 px per dp):
//   preview 144 x 192 dp = 35 % x 21 % of the screen, 16 dp (1.7 %) above the Streaming Toolbar (top ~93 %);
//   camera button 44 dp, level with the preview's bottom at the left edge (mirror of the old Shooter View
//   icon at 91 %,89 %); preview actions 28 dp, 34 dp apart (8.3 % of the width) across the preview's centre;
//   split view divider = the old gap between the panels (y 40-49 %, used by the old assertSplitScreenOpen);
//   landscape (2408 x 1080): preview 192 x 144 dp = 21 % x 35 %, toolbar top ~87 %, divider at x 50 %.
// Measure each one with `maestro hierarchy` / a screenshot, replace the value, then drop the TODO.
var P = {
  portrait: {
    cameraButton: '9%,89%',
    preview: '21%,81%',          // default place, centre
    previewTopRight: '38%,71%',  // its top-right corner (resize handle)
    actionDx: 8.3,               // % of width between the preview's action buttons
    divider: '50%,44%',          // split view divider (horizontal bar)
    phonePane: '50%,70%',        // single phone view in split view (bottom half)
    targetPane: '50%,27%',       // Target View pane in split view (top half)
    shooterPane: '25%,70%',      // both phone views: Shooter View (left of the bottom half)
    rangePane: '75%,70%',        // both phone views: Range View (right of the bottom half)
    neutral: '40%,4%',           // empty app-bar spot: a tap that changes nothing
    topRight: '79%,22%',         // where flows move the preview to (upper half, right edge)
    topRightButton: '91%,13%',   // camera button then: right edge, level with the preview's top
    lowerRight: '79%,72%',       // lower half, right edge
    lowerRightButton: '91%,80%', // camera button then: right edge, level with the preview's bottom
    farBottomLeft: '3%,92%'      // drag target that clamps the preview back to its default corner
  },
  landscape: {
    cameraButton: '4%,78%',
    preview: '12%,66%',
    previewTopRight: '22%,48%',
    actionDx: 3.7,
    divider: '50%,50%',          // upright divider
    phonePane: '25%,50%',        // phone view on the left
    targetPane: '75%,50%',
    shooterPane: '25%,27%',      // both phone views: stacked in the left half
    rangePane: '25%,73%',
    neutral: '40%,5%',
    topRight: '88%,25%',
    topRightButton: '96%,13%',
    lowerRight: '88%,66%',
    lowerRightButton: '96%,78%',
    farBottomLeft: '2%,86%'
  }
};
var orient = (typeof ORIENT !== 'undefined' && String(ORIENT).toLowerCase() === 'landscape') ? 'landscape' : 'portrait';
var p = P[orient];
var name = String(NAME);
function xy(s) { var a = String(s).replace(/%/g, '').split(','); return [Number(a[0]), Number(a[1])]; }
var at = (typeof AT !== 'undefined' && AT && String(AT).indexOf(',') > 0) ? String(AT) : p.preview;
var c = xy(at);
if (name === 'previewSplit') output.mlPoint = (c[0] - p.actionDx).toFixed(1) + '%,' + c[1] + '%';
else if (name === 'previewSwitch') output.mlPoint = c[0] + '%,' + c[1] + '%';
else if (name === 'previewClose') output.mlPoint = (c[0] + p.actionDx).toFixed(1) + '%,' + c[1] + '%';
else if (name === 'previewAt') output.mlPoint = at;
else if (p[name] !== undefined) output.mlPoint = p[name];
else throw new Error('mlPoint.js: unknown point ' + name);
