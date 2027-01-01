import client from './client'
import { appFields, articleFields, datasetFields } from '@/consts/queryFields'

export { createItem, deleteItem, updateItem, updateItemStatus, uploadFile }

const fieldsOf = {
  apps: appFields,
  articles: articleFields,
  datasets: datasetFields,
}

const links = ['apps', 'articles', 'datasets']

/**
 * Names of the fields that may be saved for a content type. Strapi 5 refuses an
 * item with any field it does not know.
 * @param {String} contentType
 */
const savable = (contentType) =>
  fieldsOf[contentType]
    .map((field) => field.split(/[ :({]/)[0])
    .filter((name) => name !== '_id' && !/file$/.test(name))

/**
 * Write an item the way Strapi 5 expects it.
 * @param {String} contentType
 * @param {Object} item
 */
const toStrapi = (contentType, item) => {
  const data = {}
  savable(contentType).forEach((name) => {
    const value = item[name]
    if (value === undefined || (value === null && links.includes(name))) return
    data[name === 'status' ? 'itemStatus' : name] = value
  })
  // a day without a time would be read in the server's own time zone
  if (/^\d{4}-\d{2}-\d{2}$/.test(data.date)) data.date += 'T00:00:00.000Z'
  return { data }
}

/**
 * Strapi 5 answers 201 and 204 where it used to answer 200.
 * @param {Object} res
 */
const settled = (res) =>
  res.status >= 200 && res.status < 300 ? { ...res, status: 200 } : res

/**
 * Create an item of the given content type with the payload.
 * @param {String} contentType
 * @param {Object} item
 */
const createItem = async (contentType, item) =>
  await client
    .post(
      `/api/${contentType}`,
      toStrapi(contentType, { ...item, status: item.status || 'created' })
    )
    .then(settled)
    .catch(failed)

/**
 * Delete an item of the given content type and id.
 * @param {String} contentType
 * @param {String} id
 */
const deleteItem = async (contentType, id) =>
  await client
    .delete(`/api/${contentType}/${id}`)
    .then(settled)
    .catch((err) => console.error(err))

/**
 * Update an item of the given content type and id with the payload.
 * @param {String} contentType
 * @param {String} id
 * @param {Object} item
 */
const updateItem = async (contentType, id, item) =>
  await client
    .put(`/api/${contentType}/${id}`, toStrapi(contentType, item))
    .then(settled)
    .catch(failed)

/**
 * Update an item status.
 * @param {String} contentType
 * @param {String} id
 * @param {String} status
 */
const updateItemStatus = async (contentType, id, status) =>
  await client
    .put(`/api/${contentType}/${id}`, { data: { itemStatus: status } })
    .then(settled)
    .catch((err) => console.error(err))

/**
 * Uploads a file to the given content type item field, in place of the file
 * that was there.
 * @param {String} contentType
 * @param {String} field
 * @param {FormData} file
 * @param {String} id
 */
const uploadFile = async (contentType, field, file, id) => {
  const ref = contentType.slice(0, -1)
  const { data: answer } = await client.get(
    `/api/${contentType}/${id}?populate=${field}`
  )
  const item = answer.data

  if (item[field]) await deleteFile(item[field].id)
  await postFile({ file, refId: item.id, ref: `api::${ref}.${ref}`, field })
}

/**
 * What to hand on when the server refused, or could not be reached.
 * @param {Error} err
 */
const failed = (err) => {
  console.error(err)
  return err.response || { status: 0 }
}

/**
 * Delete an uploads file by id.
 * @param {String} id
 */
const deleteFile = async (id) =>
  await client
    .delete(`/api/upload/files/${id}`)
    .catch((err) => console.error(err))

/**
 * Post a uploads file for the given content type item field.
 * @param {Object} args Uploads file and information
 * @param {FormData} args.file FormData object to upload
 * @param {Number} args.refId Content item row id
 * @param {String} args.ref Content type uid
 * @param {String} args.field Field for the uploads file
 */
const postFile = async ({ file, refId, ref, field }) =>
  await client
    .post('/api/upload', prepareForm({ file, refId, ref, field }))
    .catch((err) => {
      console.error(err)
      alert(`⚠️Failed to upload the file!`)
    })

/**
 * Prepare a uploads file for the given content type item field.
 * @param {Object} args Uploads file and information
 * @param {FormData} args.file FormData object to upload
 * @param {Number} args.refId Content item row id
 * @param {String} args.ref Content type uid
 * @param {String} args.field Field for the uploads file
 */
const prepareForm = ({ file, refId, ref, field }) => {
  const form = new FormData()
  form.append('files', file)
  form.append('refId', refId)
  form.append('ref', ref)
  form.append('field', field)
  return form
}
