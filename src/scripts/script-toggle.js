import { Converter } from 'opencc-js'
const traditional = Converter({ from: 'cn', to: 't' })
const simplified = Converter({ from: 't', to: 'cn' })
export const simplifyQuery = (text) => simplified(text)
export function mountScriptToggle(button, key, isChinese = () => !location.pathname.startsWith('/en/')) {
  const originals = new WeakMap()
  const attributes = new WeakMap()
  let enabled = false
  try { enabled = localStorage.getItem(key) === 'traditional' } catch {}
  const protect = /厦门渊水知月信息科技有限公司|渊水知月|[a-zA-Z0-9_./:@?%+#=&~-]+/g
  const convert = text => {
    let last = 0, output = ''
    for (const match of text.matchAll(protect)) {
      output += traditional(text.slice(last, match.index)) + match[0]
      last = match.index + match[0].length
    }
    return output + traditional(text.slice(last))
  }
  const observer = new MutationObserver(apply)
  function apply() {
    observer.disconnect()
    const chinese = isChinese()
    button.hidden = !chinese
    button.textContent = enabled ? '简' : '繁'
    button.setAttribute('aria-label', enabled ? '切换至简体中文' : '切換至繁體中文')
    button.title = button.getAttribute('aria-label')
    document.documentElement.lang = chinese ? (enabled ? 'zh-Hant' : 'zh-CN') : 'en'
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    let node
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest('script,style,code,pre,kbd,samp,textarea,input,[contenteditable], [data-script-toggle], [lang="en"], [translate="no"]')) continue
      const current = node.nodeValue
      const previous = originals.get(node)
      const source = previous && previous.output === current ? previous.source : current
      const output = chinese && enabled ? convert(source) : source
      originals.set(node, { source, output })
      if (current !== output) node.nodeValue = output
    }
    for (const element of document.body.querySelectorAll('[placeholder], [title], [aria-label]')) {
      if (element.closest('[data-script-toggle], [translate="no"]')) continue
      const saved = attributes.get(element) || {}
      for (const name of ['placeholder', 'title', 'aria-label']) {
        if (!element.hasAttribute(name)) continue
        const current = element.getAttribute(name)
        const previous = saved[name]
        const source = previous && previous.output === current ? previous.source : current
        const output = chinese && enabled ? convert(source) : source
        saved[name] = { source, output }
        if (current !== output) element.setAttribute(name, output)
      }
      attributes.set(element, saved)
    }
    observer.observe(document.body, { subtree: true, childList: true, characterData: true })
  }
  const click = () => {
    enabled = !enabled
    try { localStorage.setItem(key, enabled ? 'traditional' : 'simplified') } catch {}
    apply()
  }
  button.addEventListener('click', click)
  apply()
  return () => { observer.disconnect(); button.removeEventListener('click', click) }
}
