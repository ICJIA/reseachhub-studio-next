/**
 * Address of an item's preview in Studio. Whoever opens it has to sign in.
 * @param {Object} router
 * @param {String} contentType
 * @param {String} id
 */
export default (router, contentType, id) =>
  window.location.origin +
  router.resolve({ name: 'preview', params: { contentType, id } }).href
