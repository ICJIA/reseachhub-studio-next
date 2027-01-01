const labels = {
  created: 'Unpublished: in progress',
  submitted: 'Unpublished: waiting for review',
  published: 'Published',
}

/**
 * Say in words whether the public can see an item.
 * @param {String} status
 */
export default (status) => labels[status] || 'Unpublished'
