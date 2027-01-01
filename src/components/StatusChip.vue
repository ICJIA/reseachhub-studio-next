<template>
  <v-chip
    class="font-lato"
    :color="published ? 'green darken-3' : 'deep-orange darken-4'"
    label
    :outlined="!published"
    small
    :text-color="published ? 'white' : undefined"
    >{{ label }}</v-chip
  >
</template>

<script>
import statusLabel from '@/utils/statusLabel'

export default {
  props: {
    status: {
      type: String,
      default: '',
    },
  },
  computed: {
    label() {
      return statusLabel(this.status)
    },
    published() {
      return this.status === 'published'
    },
  },
}
</script>
