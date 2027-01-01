import DOMPurify from 'dompurify'

// Articles may hold HTML, and whoever opens one in Studio is signed in. So
// scripts, event handlers, forms and frames are taken out before it is shown.
const options = {
  ADD_ATTR: ['target'],
  FORBID_TAGS: ['form', 'input', 'button', 'select', 'textarea'],
}

/**
 * Take out of a piece of HTML whatever could act for the person reading it.
 * @param {String} html
 */
export default (html) => (html ? DOMPurify.sanitize(html, options) : html)
