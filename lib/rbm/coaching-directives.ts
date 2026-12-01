/**
 * Mock RBM → ASM coaching loop. Directives stay in module state for this
 * frontend-only phase and are listed on the RBM Approvals tab.
 */

export interface CoachingDirective {
  id: string;
  asmId: string;
  asmName: string;
  mrId: string;
  mrName: string;
  note: string;
  sentAt: string;
}

let directives: CoachingDirective[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getCoachingDirectives(): CoachingDirective[] {
  return directives;
}

export function subscribeCoachingDirectives(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function sendCoachingDirective(input: {
  asmId: string;
  asmName: string;
  mrId: string;
  mrName: string;
  note: string;
}): CoachingDirective | null {
  const note = input.note.trim();
  if (!note) return null;

  const entry: CoachingDirective = {
    id: `DIR-${Date.now()}-${input.mrId}`,
    asmId: input.asmId,
    asmName: input.asmName,
    mrId: input.mrId,
    mrName: input.mrName,
    note,
    sentAt: new Date().toISOString(),
  };
  directives = [entry, ...directives];
  emit();
  return entry;
}
