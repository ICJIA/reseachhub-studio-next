import cleanHtml from './cleanHtml'

const missing = (value) => value === null || value === undefined

/**
 * An address that can be opened without running anything.
 * @param {String} url
 */
const safeUrl = (url) => {
  if (missing(url)) return url
  if (typeof url !== 'string') return ''
  // browsers ignore spaces and control characters in front of and in a scheme
  // eslint-disable-next-line no-control-regex
  const scheme = /^([^/?#]*?):/.exec(url.replace(/[\u0000-\u0020]/g, ''))
  return !scheme || /^(https?|mailto)$/i.test(scheme[1]) ? url : ''
}

const withSafeUrl = (list) =>
  Array.isArray(list)
    ? list.map((el) =>
        el && typeof el === 'object' && 'url' in el
          ? { ...el, url: safeUrl(el.url) }
          : el
      )
    : missing(list)
    ? list
    : []

const withCleanCells = (list) =>
  Array.isArray(list)
    ? list.map((row) =>
        Object.keys(row || {}).reduce(
          (all, key) => ({
            ...all,
            [key]: row[key] ? cleanHtml(String(row[key])) : row[key],
          }),
          {}
        )
      )
    : missing(list)
    ? list
    : []

/**
 * A copy of an item for showing only, never for saving. The text of an article
 * is cleaned where it is turned into HTML (SafeArticleView).
 * @param {Object} item
 */
export default (item) =>
  item && {
    ...item,
    citation: cleanHtml(item.citation),
    contributors: withSafeUrl(item.contributors),
    doi: safeUrl(item.doi),
    sources: withSafeUrl(item.sources),
    url: safeUrl(item.url),
    variables: withCleanCells(item.variables),
  }
