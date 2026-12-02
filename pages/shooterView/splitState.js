// Remembers whether this flow left Split Screen open (output.splitOpen), so clean-up steps only try to
// close it when it is open: the split layout has no label to check. Pass env OPEN = 'true' | 'false'.
output.splitOpen = String(OPEN) === 'true';
