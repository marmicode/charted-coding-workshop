export const signInRouterHelper = {
  PATH: 'sign-in' as const,

  signIn() {
    return ['/', this.PATH];
  },
};
