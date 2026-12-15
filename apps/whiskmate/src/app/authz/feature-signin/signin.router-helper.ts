export const signinRouterHelper = {
  PATH: 'signin' as const,

  signin() {
    return ['/', this.PATH];
  },
};
