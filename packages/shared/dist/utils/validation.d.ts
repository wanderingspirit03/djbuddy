import { z } from 'zod';
export declare const validateData: <T>(schema: z.ZodSchema<T>, data: unknown) => T;
export declare const safeValidateData: <T>(schema: z.ZodSchema<T>, data: unknown) => {
    success: true;
    data: T;
} | {
    success: false;
    error: string;
};
export declare const isValidUrl: (url: string) => boolean;
export declare const validateApiKey: (apiKey: string) => boolean;
export declare const validateBpm: (bpm: number) => boolean;
export declare const validateBarNumber: (bar: number) => boolean;
