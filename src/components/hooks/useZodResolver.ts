import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback } from 'react';
import type { FieldValues } from 'react-hook-form';
import type { ZodSchema } from 'zod';

export const useZodResolver = <T extends FieldValues>(
  schema: { signUp: ZodSchema<T>; login: ZodSchema<T> },
  isNewUser: boolean
) => {
  return useCallback(
    () => zodResolver(isNewUser ? schema.signUp : schema.login),
    [isNewUser, schema.signUp, schema.login]
  );
};

