<template>
  <div>
    <BaseViewTitle page="Item preview" />

    <div v-if="item" class="text-center mt-4">
      <StatusChip :status="item.status" />
    </div>

    <component :is="previewOf" v-if="item" :item="item" :view="true" />

    <p v-else-if="missing" class="text-center font-lato mt-8">
      This item was not found. It may have been deleted.
    </p>
  </div>
</template>

<script>
import { fetchItemById as fetchAppById } from '@/services/client.apps'
import { fetchItemById as fetchArticleById } from '@/services/client.articles'
import { fetchItemById as fetchDatasetById } from '@/services/client.datasets'

const fetchers = {
  apps: fetchAppById,
  articles: fetchArticleById,
  datasets: fetchDatasetById,
}

export default {
  components: {
    BaseViewTitle: () => import('@/components/BaseViewTitle'),
    PreviewDialogApp: () => import('@/components/PreviewDialogApp'),
    PreviewDialogArticle: () => import('@/components/PreviewDialogArticle'),
    PreviewDialogDataset: () => import('@/components/PreviewDialogDataset'),
    StatusChip: () => import('@/components/StatusChip'),
  },
  data() {
    return { item: null, missing: false }
  },
  computed: {
    previewOf() {
      return {
        apps: 'PreviewDialogApp',
        articles: 'PreviewDialogArticle',
        datasets: 'PreviewDialogDataset',
      }[this.$route.params.contentType]
    },
  },
  async created() {
    const { contentType, id } = this.$route.params
    const res = await fetchers[contentType](id)
    this.item = (res && res.data) || null
    this.missing = !this.item
  },
}
</script>
