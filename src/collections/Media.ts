import type { CollectionConfig } from 'payload'

import {
  FixedToolbarFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

import { anyone } from '../access/anyone'
import { authenticated } from '../access/authenticated'
import { imagekit, IMAGEKIT_FOLDER } from '../utilities/imagekit'

// Serial upload queue — prevents ImageKit rate-limit errors on batch uploads
let uploadQueue: Promise<void> = Promise.resolve()

function queueUpload(task: () => Promise<void>): void {
  uploadQueue = uploadQueue
    .then(() => new Promise<void>((r) => setTimeout(r, 500))) // brief gap between uploads
    .then(() => task())
    .catch(() => {})
}

/** Scripts that create media via the Local API and then exit should await this
 * before exiting, or their docs' ImageKit uploads (queued, fire-and-forget)
 * never get a chance to run. */
export function waitForMediaUploadQueue(): Promise<void> {
  return uploadQueue
}

async function uploadWithRetry(task: () => Promise<void>, retries = 5): Promise<void> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await task()
      return
    } catch (err) {
      if (attempt === retries) throw err
      await new Promise((r) => setTimeout(r, attempt * 2000))
    }
  }
}

/** ImageKit file path (e.g. /redletterclay/foo.jpg) from a stored imagekitUrl
 * (https://ik.imagekit.io/<endpoint-id>/redletterclay/foo.jpg). */
function imagekitPathFromUrl(url: string): string | null {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean)
    return parts.length > 1 ? '/' + parts.slice(1).map(decodeURIComponent).join('/') : null
  } catch {
    return null
  }
}

/** Delete a media doc's ImageKit file — unless another media doc still points at the same URL.
 * Uses the stored imagekitUrl; falls back to <IMAGEKIT_FOLDER>/<filename> for docs without one. */
async function deleteImagekitFile(
  payload: any,
  doc: { id: number | string; imagekitUrl?: string | null; filename?: string | null },
) {
  const url = doc.imagekitUrl
  if (url) {
    const shared = await payload.count({
      collection: 'media',
      where: { and: [{ imagekitUrl: { equals: url } }, { id: { not_equals: doc.id } }] },
      overrideAccess: true,
    })
    if (shared.totalDocs > 0) {
      payload.logger.info(`ImageKit delete skipped (still used by another media doc): ${url}`)
      return
    }
  }
  const filePath = url
    ? imagekitPathFromUrl(url)
    : doc.filename
      ? `${IMAGEKIT_FOLDER}/${doc.filename}`
      : null
  if (!filePath) return
  const name = filePath.split('/').pop()!
  const folder = filePath.slice(0, filePath.lastIndexOf('/')) || '/'
  const results = (await imagekit.assets.list({ searchQuery: `name = "${name}"`, path: folder })) as any[]
  const file = results.find((f: any) => f.filePath === filePath)
  if (file) {
    await imagekit.files.delete(file.fileId)
    payload.logger.info(`ImageKit delete: ${file.filePath}`)
  }
}

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export const Media: CollectionConfig = {
  slug: 'media',
  folders: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: anyone,
    update: authenticated,
  },
  hooks: {
    afterRead: [
      ({ doc }) => {
        if (doc.imagekitUrl) doc.url = doc.imagekitUrl
        return doc
      },
    ],
    afterDelete: [
      ({ doc, req }) => {
        if (!doc.imagekitUrl && !doc.filename) return
        const payload = req.payload
        // Delete from ImageKit asynchronously — don't block the Payload response.
        // Goes by the stored URL: replaced files have a unique ImageKit name that differs from doc.filename.
        ;(async () => {
          try {
            await deleteImagekitFile(payload, doc)
          } catch (err) {
            payload.logger.warn(`ImageKit delete failed for ${doc.imagekitUrl || doc.filename}: ${err}`)
          }
        })()
      },
    ],
    afterChange: [
      ({ doc, previousDoc, operation, req }) => {
        // Only upload to ImageKit when a file is actually present (create or file replacement)
        if (!doc.filename) return doc

        // A new file was uploaded over an existing doc ("Replace file" in the admin)
        const fileReplaced =
          operation === 'update' &&
          (Boolean(req.file) ||
            previousDoc?.filename !== doc.filename ||
            previousDoc?.filesize !== doc.filesize)

        // Skip if ImageKit URL already set and the file didn't change
        // (e.g. alt text / focal point edits, or seeded content re-saved)
        if (doc.imagekitUrl && !fileReplaced) return doc
        const oldImagekitUrl: string | null = fileReplaced ? previousDoc?.imagekitUrl || null : null

        const filePath = path.join(dirname, '../../public/media', doc.filename)
        if (!fs.existsSync(filePath)) return doc

        // Capture values needed for the deferred upload (req may be closed after response)
        const docId = doc.id
        const docFilename = doc.filename
        const docMimeType = doc.mimeType
        const payload = req.payload

        // Queue uploads serially so batch uploads don't hit ImageKit rate limits.
        // Each upload retries up to 3 times with backoff before giving up.
        queueUpload(() =>
          uploadWithRetry(async () => {
            const { toFile } = await import('@imagekit/nodejs')
            const buffer = fs.readFileSync(filePath)
            const ikFile = await toFile(buffer, docFilename, { type: docMimeType })
            const ikResponse = await imagekit.files.upload({
              file: ikFile,
              fileName: docFilename,
              folder: IMAGEKIT_FOLDER,
              // Replacements get a unique name so the CDN can't serve a cached copy of the old image
              useUniqueFileName: Boolean(oldImagekitUrl),
              overwriteFile: !oldImagekitUrl,
            })
            await payload.db.updateOne({
              collection: 'media',
              id: docId,
              data: { imagekitUrl: ikResponse.url },
            })
            payload.logger.info(`ImageKit upload: ${ikResponse.url}`)
            // The replaced file is left on ImageKit on purpose: cached pages keep pointing at the
            // old URL until they revalidate, and deleting it would break their images meanwhile.
            if (oldImagekitUrl && oldImagekitUrl !== ikResponse.url) {
              payload.logger.info(`ImageKit: replaced ${oldImagekitUrl} (old file kept)`)
            }
          }).catch((err) => {
            payload.logger.warn(`ImageKit upload failed for ${docFilename} after retries: ${err}`)
          }),
        )

        return doc
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      //required: true,
    },
    {
      name: 'caption',
      type: 'richText',
      editor: lexicalEditor({
        features: ({ rootFeatures }) => {
          return [...rootFeatures, FixedToolbarFeature(), InlineToolbarFeature()]
        },
      }),
    },
    {
      name: 'imagekitUrl',
      type: 'text',
      admin: { readOnly: true, description: 'Set automatically by the seed script' },
    },
  ],
  upload: {
    // Upload to the public/media directory in Next.js making them publicly accessible even outside of Payload
    staticDir: path.resolve(dirname, '../../public/media'),
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
      },
      {
        name: 'small',
        width: 600,
      },
      {
        name: 'medium',
        width: 900,
      },
      {
        name: 'large',
        width: 1400,
      },
      {
        name: 'xlarge',
        width: 1920,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
      },
    ],
  },
}
