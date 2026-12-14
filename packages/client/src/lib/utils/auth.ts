export type NeonUser = {
  name: string;
  email: string;
};

/** The signed-in user of a Neon Auth session, or null. */
export const readNeonUser = (data: {
  user?: { name: string; email: string } | null;
}): NeonUser | null =>
  data.user ? { name: data.user.name, email: data.user.email } : null;
