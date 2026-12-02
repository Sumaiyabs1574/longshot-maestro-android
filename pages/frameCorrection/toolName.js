// 'Straighten max' -> 'Straighten', 'Perspective min' -> 'Vertical perspective'. Sets output.toolName.
// A ' T1' / ' T2' suffix is a key only too (multi-camera flows keep one value per camera, e.g. 'Straighten T2').
var k = String(KEY).replace(/ (max|min|T1|T2)$/, '');
output.toolName = (k === 'Perspective') ? 'Vertical perspective' : k;
