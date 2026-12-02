// Y position of a row in the "Camera Settings" sheet. Pass the row with env ROW ('1' or '2').
// Measured with EXACTLY TWO cameras listed on SM-A135F (1080x2408), app 5.4.5, 2026-11-13:
// row 1 y=1840px (76%), row 2 y=2008px (83%). The sheet grows upwards, so these shift if the
// bench ever has a different number of cameras - re-measure then.
// X positions used with this Y: 46% name field, 75% pencil, 81% save tick, 90% bin / cancel X.
output.rowY = (typeof ROW !== 'undefined' && String(ROW) === '2') ? '83%' : '76%';
