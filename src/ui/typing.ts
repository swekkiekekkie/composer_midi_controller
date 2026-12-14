const TEXT_INPUTS = ['text', 'number', 'search', 'email', 'url', 'password', 'tel'];

/**
 * Whether a key press is going into a text field or an open list, so shortcuts should leave it
 * alone. A slider or a checkbox doesn't count: Space still plays after you've touched one.
 */
export function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return true;
  return target instanceof HTMLInputElement && TEXT_INPUTS.includes(target.type);
}
