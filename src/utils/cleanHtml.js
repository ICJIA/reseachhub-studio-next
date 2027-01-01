import DOMPurify from 'dompurify'

// Articles may hold HTML, and whoever opens one in Studio is signed in. So
// scripts, event handlers, forms and frames are taken out before it is shown.
const options = {
  ADD_ATTR: ['target'],
  FORBID_TAGS: ['form', 'input', 'button', 'select', 'textarea'],
}

// An instance of its own, so that its rules apply here and nowhere else.
const purifier = DOMPurify(window)

// What tables, formulas and text need. Any other property is left out.
const allowedStyles = new RegExp(
  `^(${[
    '(min-|max-)?(width|height)',
    '(margin|padding)-(top|right|bottom|left)',
    'top|right|bottom|left|position|display|float|clear|vertical-align',
    'border-(top|right|bottom|left)-(color|style|width)',
    'border-collapse|-webkit-border-(horizontal|vertical)-spacing',
    'color|background-color|font-(family|size|style|weight)|line-height',
    'letter-spacing|text-(align|indent|transform|decoration-line)',
    'text-wrap-(mode|style)|white-space-collapse|list-style-type',
    'overflow-(x|y|wrap)|word-break',
  ].join('|')})$`
)
const allowedFunctions = /\b(rgba?|hsla?|calc)\(/gi

/**
 * The allowed styles, written out again. An address, a variable or any other
 * function makes a value unusable.
 * @param {CSSStyleDeclaration} style
 */
const cleanStyle = (style) =>
  Array.from(style)
    .map((name) => [
      name,
      style.getPropertyValue(name),
      style.getPropertyPriority(name),
    ])
    .filter(
      ([name, value]) =>
        value &&
        allowedStyles.test(name) &&
        !/[(\\<{};]/.test(value.replace(allowedFunctions, '')) &&
        (name !== 'position' || /^(static|relative)$/.test(value))
    )
    .map(([name, value, top]) => `${name}: ${value}${top && ' !important'};`)
    .join(' ')

/**
 * The plain rules of a style sheet, cleaned, and only for what is inside an
 * element with the class "cleaned-html" (App.vue keeps that in its frame).
 * ":where" leaves the weight of a rule as its author wrote it.
 * @param {String} css
 */
const cleanSheet = (css) => {
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(css)
  const text = Array.from(sheet.cssRules)
    .filter((rule) => rule instanceof CSSStyleRule)
    .map(
      (rule) =>
        `:where(.cleaned-html) :is(${rule.selectorText}) { ${cleanStyle(
          rule.style
        )} }`
    )
    .join('\n')
  // a "<" could end the style element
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
  if (node.hasAttribute('style')) {
    const style = node.style ? cleanStyle(node.style) : ''
    if (style) node.setAttribute('style', style)
    else node.removeAttribute('style')
  }
})

/**
 * Take out of a piece of HTML whatever could act for the person reading it.
 * @param {String} html
 */
export default (html) => (html ? purifier.sanitize(html, options) : html)
