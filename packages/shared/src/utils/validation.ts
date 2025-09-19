import { z } from 'zod';

export const validateData = <T>(schema: z.ZodSchema<T>, data: unknown): T => {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
      throw new Error(`Validation failed: ${issues.join(', ')}`);
    }
    throw error;
  }
};

export const safeValidateData = <T>(schema: z.ZodSchema<T>, data: unknown): { success: true; data: T } | { success: false; error: string } => {
  try {
    const result = schema.parse(data);
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const issues = error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);
      return { success: false, error: `Validation failed: ${issues.join(', ')}` };
    }
    return { success: false, error: error instanceof Error ? error.message : 'Unknown validation error' };
  }
};

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const validateApiKey = (apiKey: string): boolean => {
  return typeof apiKey === 'string' && apiKey.length > 10 && apiKey.startsWith('sk-');
};

export const validateBpm = (bpm: number): boolean => {
  return typeof bpm === 'number' && bpm >= 60 && bpm <= 200;
};

export const validateBarNumber = (bar: number): boolean => {
  return typeof bar === 'number' && bar >= 0 && Number.isInteger(bar);
};