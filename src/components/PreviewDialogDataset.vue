<template>
  <v-col class="mx-auto mt-6 px-0" cols="12" sm="10" lg="8" xl="7">
    <DatasetView
      v-if="view"
      :downloader="nodownloader"
      :item="safe"
      :preview="true"
    />

    <v-col v-else cols="12" md="6">
      <DatasetCard :item="safe" :preview="true" />
    </v-col>
  </v-col>
</template>

<script>
import safeItem from '@/utils/safeItem'

const DatasetCard = () => import('researchhub-lib').then((m) => m.DatasetCard)
const DatasetView = () => import('researchhub-lib').then((m) => m.DatasetView)

export default {
  components: {
    DatasetCard,
    DatasetView,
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
