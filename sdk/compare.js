// Shared by the web filter and SDK. Missing evidence must never become a yes.
export function assess(entries) {
  const blocked = [];
  const limited = [];
  const unclear = [];
  for (const [id, answer] of entries) {
    switch (answer) {
      case 'supported': break;
      case 'unsupported':
      case 'no_hardware': blocked.push(id); break;
      case 'partial': limited.push(id); break;
      default: unclear.push(id);
    }
  }
  const verdict = blocked.length ? 'no' : limited.length || unclear.length ? 'partly' : 'yes';
  return { verdict, blocked, limited, unclear };
}
