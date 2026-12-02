// Sets output.fcSkip from the optional env FC_ACTION ('skip'); default is CONFIRM.
output.fcSkip = (typeof FC_ACTION !== 'undefined') && String(FC_ACTION).toLowerCase() === 'skip';
