import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import '@fontsource-variable/familjen-grotesk/wght.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import './custom.css'
import Landing from './Landing.vue'
import SiteFooter from './SiteFooter.vue'
import FormBody from './FormBody.vue'
import AuthCheck from './AuthCheck.vue'
import GmailAlias from './GmailAlias.vue'
import EmailRegex from './EmailRegex.vue'
import ErrorBody from './ErrorBody.vue'
import RedirectPick from './RedirectPick.vue'
import SizeLimit from './SizeLimit.vue'
import RegexEscape from './RegexEscape.vue'
import InboxPick from './InboxPick.vue'
import AxiosTimeout from './AxiosTimeout.vue'
import InboxRequest from './InboxRequest.vue'
import RateLimit from './RateLimit.vue'
import UrlEncode from './UrlEncode.vue'

export default {
  extends: DefaultTheme,
  /** The stock footer hides next to a sidebar, so docs pages get this one. */
  Layout: () => h(DefaultTheme.Layout, null, { 'doc-after': () => h(SiteFooter) }),
  enhanceApp({ app }) {
    app.component('Landing', Landing)
    app.component('FormBody', FormBody)
    app.component('AuthCheck', AuthCheck)
    app.component('GmailAlias', GmailAlias)
    app.component('EmailRegex', EmailRegex)
    app.component('ErrorBody', ErrorBody)
    app.component('RedirectPick', RedirectPick)
    app.component('SizeLimit', SizeLimit)
    app.component('RegexEscape', RegexEscape)
    app.component('InboxPick', InboxPick)
    app.component('AxiosTimeout', AxiosTimeout)
    app.component('InboxRequest', InboxRequest)
    app.component('RateLimit', RateLimit)
    app.component('UrlEncode', UrlEncode)
  },
} satisfies Theme
