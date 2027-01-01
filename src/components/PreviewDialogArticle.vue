<template>
  <div>
    <ArticleView
      v-if="view"
      id="article-view"
      class="cleaned-html"
      :downloader="nodownloader"
      :item="safe"
      :preview="true"
    />

    <v-col v-else class="mx-auto mt-6 px-0" cols="12" sm="10" lg="8" xl="7">
      <ArticleCard
        :horizontal="$vuetify.breakpoint.smAndUp"
        :item="safe"
        :preview="true"
      />
    </v-col>
  </div>
</template>

<script>
import safeItem from '@/utils/safeItem'

const ArticleCard = () => import('researchhub-lib').then((m) => m.ArticleCard)
const ArticleView = () => import('@/components/SafeArticleView')

export default {
  components: {
    ArticleCard,
    ArticleView,
  },
  props: {
    item: {
      type: Object,
      default: null,
    },
    view: Boolean,
  },
  computed: {
    safe() {
      return safeItem(this.item)
    },
  },
  methods: {
    nodownloader() {
      alert('⚠️Cannot download files in preview!')
    },
  },
}
</script>

<style scoped>
#article-view {
  font-family: 'Gentium Book Basic', serif;
}
</style>
