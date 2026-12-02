// Timeout for waitForBlinkToEnd.yaml: env TIMEOUT (ms) or 30000.
output.blinkTimeout = (typeof TIMEOUT !== 'undefined' && String(TIMEOUT) !== '') ? parseInt(TIMEOUT, 10) : 30000;
