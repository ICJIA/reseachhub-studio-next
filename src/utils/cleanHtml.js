import DOMPurify from 'dompurify'

// Articles may hold HTML, and whoever opens one in Studio is signed in. So
// scripts, event handlers, forms and frames are taken out before it is shown.
const options = {
  ADD_ATTR: ['target'],
  FORBID_TAGS: ['form', 'input', 'button', 'select', 'textarea'],
}

// An instance of its own, so that its rules apply here and nowhere else.
const purifier = DOMPurify(window)

/**
 * Formulas and tables need their own styles. Nothing needs to lie over the rest
 * of Studio, or to load a file through a style.
 * @param {CSSStyleDeclaration} style
 */
const cleanStyle = (style) => {
  if (!/^(|static|relative)$/.test(style.position)) {
    style.removeProperty('position')
  }
  style.removeProperty('z-index')
  Array.from(style).forEach((name) => {
    if (/url\(|image-set\(|src\(/i.test(style.getPropertyValue(name))) {
      style.removeProperty(name)
    }
  })
}

/**
 * The plain rules of a style sheet, cleaned. Everything else (imports, fonts,
 * animations) is left out, and so are rules for the page as a whole.
 * @param {String} css
 */
const cleanSheet = (css) => {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(css)
  const text = Array.from(sheet.cssRules)
    .filter((rule) => rule instanceof CSSStyleRule)
    .filter(
      (rule) => !/(^|[\s,>+~])(html|body|:root|\*)/i.test(rule.selectorText)
    )
    .map((rule) => {
      cleanStyle(rule.style)
      return `${rule.selectorText} { ${rule.style.cssText} }`
    })
    .join('\n')
  // an escaped "<" comes back as itself, and could end the style element
  return text.includes('<') ? '' : text
}

purifier.addHook('afterSanitizeElements', (node) => {
  if (/^style$/i.test(node.nodeName)) {
    try {
      node.textContent = cleanSheet(node.textContent)
    } catch (e) {
      node.textContent = ''
    }
  }
})

purifier.addHook('afterSanitizeAttributes', (node) => {
  // a page opened in a new tab must not be able to change this one
  if (node.hasAttribute('target')) {
    node.setAttribute('target', '_blank')
    node.setAttribute('rel', 'noopener noreferrer')
  }
  if (node.style && node.hasAttribute('style')) cleanStyle(node.style)
})

/**
 * Take out of a piece of HTML whatever could act for the person reading it.
 * @param {String} html
 */
export default (html) => (html ? purifier.sanitize(html, options) : html)
