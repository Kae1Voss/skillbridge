import * as React from 'react';

/**
 * A hook that returns a context value or throws an error if the context is null.
 *
 * @param context - The context.
 * @param name - The name of the context.
 * @returns The context value.
 */
export function useStrictContext<T>(context: React.Context<T | null>, name: string) {
  const value = React.useContext(context);

  if (value === null) {
    throw new Error(`\`${name}\` context cannot be used outside of \`${name}Provider‘`);
  }

  return value;
}
