/** Package-owned invariant companion for `dsh-desktop-pet`. */
const PACKAGE_NAME = 'dsh-desktop-pet';
/** Cordis companion plugin name. */
export const name = 'client-ui-pet-invariant';
/** Service required before the companion can reserve package ownership. */
export const inject = ['invariants'];
// No runtime invariant: Cordis owns both slot disposal and the Host effect that
// unregisters the loopback route and terminates the native companion. Browser
// and Host integration tests cover those package-owned boundaries.
const install = () => { };
/** Reserve this package's invariant ownership. */
export const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
/* jscpd:ignore-end */
//# sourceMappingURL=invariant.js.map