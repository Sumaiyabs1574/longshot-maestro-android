// Sets output.fcLandscape from the optional env LAYOUT ('landscape'); default portrait.
output.fcLandscape = (typeof LAYOUT !== 'undefined') && String(LAYOUT).toLowerCase() === 'landscape';
