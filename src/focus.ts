export type Target = { type: 'edit' | 'delete'; id: string } | { type: 'empty' };

export function focusAfterDelete(visibleIds: string[], removedId: string): Target {
  const index = visibleIds.indexOf(removedId);
  const neighbor = index < 0 ? undefined : visibleIds[index + 1] ?? visibleIds[index - 1];
  return neighbor === undefined ? { type: 'empty' } : { type: 'edit', id: neighbor };
}
