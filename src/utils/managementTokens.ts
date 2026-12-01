const tokenKey = (participantId: string) => `amigo-secreto:management-token:${participantId}`;

export function getManagementToken(participantId: string): string | null {
  try {
    return window.localStorage.getItem(tokenKey(participantId));
  } catch {
    return null;
  }
}

export function saveManagementToken(participantId: string, token: string): boolean {
  try {
    window.localStorage.setItem(tokenKey(participantId), token);
    return true;
  } catch {
    return false;
  }
}
