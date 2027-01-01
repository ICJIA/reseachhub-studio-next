export { baseFields, appFields, articleFields, datasetFields }

// Strapi 5 calls an item's lasting id documentId, and its own admin needs the
// word "status", so there the field is itemStatus. Studio keeps its own names.
const baseFields = [
  '_id: documentId',
  'title',
  'slug',
  'date',
  'status: itemStatus',
]

const publishedLinks = (name) =>
  `${name} (sort: "date:desc", filters: { itemStatus: { eq: "published" } }) { _id: documentId title slug }`

const appFields = [
  ...baseFields,
  'external',
  'categories',
  'tags',
  'image',
  'contributors',
  'description',
  'url',
  'citation',
  'funding',
  publishedLinks('articles'),
  publishedLinks('datasets'),
]

const articleFields = [
  ...baseFields,
  'external',
  'categories',
  'tags',
  'splash',
  'thumbnail',
  'abstract',
  'authors',
  'images',
  'markdown',
  'citation',
  'doi',
  'funding',
  'mainfiletype',
  'mainfile { name url }',
  'extrafile { name url }',
  publishedLinks('apps'),
  publishedLinks('datasets'),
]

const datasetFields = [
  ...baseFields,
  'external',
  'categories',
  'tags',
  'project',
  'sources',
  'timeperiod',
  'unit',
  'variables',
  'description',
  'notes',
  'citation',
  'funding',
  'datafile { name url }',
  publishedLinks('apps'),
  publishedLinks('articles'),
]
