//#region lib/types/invariant.js
/** Package-owned invariant companion for `dsh-desktop-pet`. */
const PACKAGE_NAME = "dsh-desktop-pet";
/** Cordis companion plugin name. */
const name = "client-ui-pet-invariant";
/** Service required before the companion can reserve package ownership. */
const inject = ["invariants"];
const install = () => {};
/** Reserve this package's invariant ownership. */
const apply = (ctx) => Promise.resolve(ctx.invariants.register(PACKAGE_NAME, install));
//#endregion
export { apply, inject, name };
