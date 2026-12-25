/** For reading back anything that was saved or sent: is it an object with keys? */
export const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
