import { ArticleView } from 'researchhub-lib'
import cleanHtml from '@/utils/cleanHtml'

// The library's article page, with the article's HTML cleaned
export default {
  extends: ArticleView,
  computed: {
    articleBody() {
      const { main, footer } = ArticleView.computed.articleBody.call(this)
      return { main: cleanHtml(main), footer: cleanHtml(footer) }
    },
  },
}
