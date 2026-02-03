import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createHash, randomUUID } from 'crypto'
import * as fs from 'fs'
import * as os from 'os'
import * as path from 'path'

const MAX_USER_IMAGE_SIZE_BYTES = 7 * 1024 * 1024
const BASE_IMAGE_STORAGE_PATH = 'hopewojak.webp'
// Upload generated images to dedicated bucket (create in Supabase Dashboard → Storage → New bucket → "generated-pfp", make it public)
const GENERATED_BUCKET = 'generated-pfp'
const GENERATED_PREFIX = ''
// Fallback when built URL returns 400 – use your bucket’s public URL if it works in browser
const FALLBACK_BASE_IMAGE_URL = 'https://vjyqwawcjlftcxyhcuje.supabase.co/storage/v1/object/public/images/hopewojak.webp'

const MAX_GENERATIONS_PER_USER = 2
const RATE_LIMIT_WINDOW_HOURS = 24
const RATE_LIMIT_TABLE = 'pfp_generations'

const PFP_PROMPT = `Generate a new image where the character from the FIRST image is posing exactly like the character in the SECOND image.

Requirements:
- The output must be the FIRST image's character (their exact face, hair, features, clothing style - everything that makes them recognizable)
- Copy the pose from the SECOND image (hands together in prayer position)
- Copy the green glowing background from the SECOND image
- The character in the output must look 100% like the FIRST image character, just in a different pose with green glow
- Square (1:1) image`

function setCors(res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
}

function writeGcpKey() {
  const raw = process.env.GCP_SERVICE_ACCOUNT_KEY
  if (raw == null || typeof raw !== 'string') {
    throw new Error('GCP_SERVICE_ACCOUNT_KEY is not set')
  }
  const s = String(raw).trim()
  if (!s) throw new Error('GCP_SERVICE_ACCOUNT_KEY is not set')
  let jsonStr: string
  if (s.startsWith('{')) {
    jsonStr = s
  } else if (s.startsWith('"')) {
    try {
      jsonStr = JSON.parse(s) as string
    } catch {
      const decoded = Buffer.from(s, 'base64').toString('utf8')
      jsonStr = typeof decoded === 'string' && decoded.startsWith('{') ? decoded : s
    }
  } else {
    try {
      const decoded = Buffer.from(s, 'base64').toString('utf8')
      jsonStr = typeof decoded === 'string' ? decoded : s
    } catch {
      jsonStr = s
    }
  }
  // Use OS temp dir so it works on Windows (e.g. %TEMP%) and Vercel (/tmp)
  const tmpPath = path.join(os.tmpdir(), 'gcp-pfp-key.json')
  fs.writeFileSync(tmpPath, jsonStr, 'utf8')
  process.env.GOOGLE_APPLICATION_CREDENTIALS = tmpPath
}

function envStr(name: string): string | null {
  const v = process.env[name]
  return v != null && typeof v === 'string' && v.trim() !== '' ? v.trim() : null
}

function getClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for']
  if (forwarded) {
    const first = typeof forwarded === 'string' ? forwarded.split(',')[0] : forwarded[0]
    if (first) return first.trim()
  }
  const real = req.headers['x-real-ip']
  if (real && typeof real === 'string') return real.trim()
  return (req.socket?.remoteAddress as string) || 'unknown'
}

function hashUserKey(ip: string): string {
  const salt = envStr('RATE_LIMIT_SALT') || 'hope-pfp-default'
  return createHash('sha256').update(ip + salt).digest('hex')
}

function formatStorageError(error: unknown): string {
  const empty = 'download failed (use BASE_IMAGE_URL in .env.local to skip storage)'
  if (error == null) return empty
  const msg = (error as { message?: string }).message
  if (typeof msg === 'string' && msg.trim() && msg !== '{}') return msg
  if (typeof error === 'object' && (error as object).constructor?.name) return String((error as object).constructor?.name)
  try {
    const s = JSON.stringify(error)
    if (s && s !== '{}') return s
  } catch {
    // ignore
  }
  return empty
}

async function fetchImageFromUrl(url: string): Promise<{ base64: string; mimeType: string }> {
  const res = await fetch(url, {
    headers: {
      Accept: 'image/webp,image/*,*/*',
      'User-Agent': 'Hope-PFP/1.0 (https://github.com)',
    },
  })
  if (!res.ok) throw new Error(`Base image fetch failed: ${res.status} ${res.statusText}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const mimeType = res.headers.get('content-type') || 'image/webp'
  return { base64: buf.toString('base64'), mimeType: mimeType.split(';')[0].trim() }
}

/** Extract X/Twitter username from profile URL. Returns null if not a supported URL. */
function extractXUsername(profileUrl: string): string | null {
  if (!profileUrl || typeof profileUrl !== 'string') return null
  const trimmed = profileUrl.trim()
  // x.com/username, twitter.com/username, with or without trailing slash or query
  const match = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?(?:x\.com|twitter\.com)\/([a-zA-Z0-9_]+)/i)
  return match ? match[1] : null
}

/** Fetch X/Twitter profile picture by username. Tries unavatar.io (twitter then x). */
async function fetchXProfileImage(username: string): Promise<{ base64: string; mimeType: string }> {
  const encoded = encodeURIComponent(username)
  const urls = [
    `https://unavatar.io/twitter/${encoded}`,
    `https://unavatar.io/x/${encoded}`,
  ]
  let lastErr: Error | null = null
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        headers: {
          Accept: 'image/webp,image/png,image/jpeg,*/*',
          'User-Agent': 'Mozilla/5.0 (compatible; Hope-PFP/1.0)',
        },
      })
      if (!res.ok) {
        lastErr = new Error(`Profile picture not found (${res.status}). Check the X username or try uploading a photo.`)
        continue
      }
      const buf = Buffer.from(await res.arrayBuffer())
      const mimeType = (res.headers.get('content-type') || 'image/jpeg').split(';')[0].trim()
      return { base64: buf.toString('base64'), mimeType }
    } catch (e) {
      lastErr = e instanceof Error ? e : new Error(String(e))
      continue
    }
  }
  throw lastErr ?? new Error('Could not load X profile picture. Try uploading a photo instead.')
}

async function getBaseImageBase64(): Promise<{ base64: string; mimeType: string }> {
  // 1) Explicit BASE_IMAGE_URL (e.g. from .env.local)
  const baseUrl = envStr('BASE_IMAGE_URL')
  if (baseUrl) return fetchImageFromUrl(baseUrl)

  // 2) Build public URL from SUPABASE_URL; if it fails (e.g. 400), try fallback
  const supabaseUrl = envStr('SUPABASE_URL')
  if (supabaseUrl) {
    const base = supabaseUrl.replace(/\/$/, '')
    const publicUrl = `${base}/storage/v1/object/public/images/${BASE_IMAGE_STORAGE_PATH}`
    try {
      return await fetchImageFromUrl(publicUrl)
    } catch (e) {
      try {
        return await fetchImageFromUrl(FALLBACK_BASE_IMAGE_URL)
      } catch (fallbackErr) {
        const msg = e instanceof Error ? e.message : String(e)
        throw new Error(`${msg} (fallback URL also failed)`)
      }
    }
  }

  // 3) No SUPABASE_URL – try fallback anyway (e.g. same project)
  try {
    return await fetchImageFromUrl(FALLBACK_BASE_IMAGE_URL)
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    throw new Error(`Set SUPABASE_URL or BASE_IMAGE_URL in .env.local. Fallback failed: ${msg}`)
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCors(res)
  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }
  // GET = test base image only (open in browser to debug)
  if (req.method === 'GET') {
    try {
      const baseImage = await getBaseImageBase64()
      res.status(200).json({
        ok: true,
        message: 'Base image loaded',
        bytes: baseImage.base64.length,
        mimeType: baseImage.mimeType,
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      res.status(500).json({ ok: false, error: msg })
    }
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    // Validate env first so dependencies never see undefined (avoids "startsWith" crashes in libs)
    const gcpKey = envStr('GCP_SERVICE_ACCOUNT_KEY')
    const project = envStr('GCP_PROJECT_ID')
    const supabaseUrl = envStr('SUPABASE_URL')
    const supabaseKey = envStr('SUPABASE_SERVICE_ROLE_KEY')
    const baseImageUrl = envStr('BASE_IMAGE_URL')
    if (!gcpKey) {
      res.status(500).json({ error: 'GCP_SERVICE_ACCOUNT_KEY is not set or empty. Add it to .env.local and restart vercel dev.' })
      return
    }
    if (!project) {
      res.status(500).json({ error: 'GCP_PROJECT_ID is not set or empty. Add it to .env.local and restart vercel dev.' })
      return
    }
    const hasBaseImage = (supabaseUrl && supabaseKey) || baseImageUrl
    if (!hasBaseImage) {
      res.status(500).json({ error: 'Set SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY, or BASE_IMAGE_URL in .env.local.' })
      return
    }
    if (!supabaseUrl || !supabaseKey) {
      res.status(500).json({ error: 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for upload. Add them to .env.local.' })
      return
    }

    let imageBase64: string
    let mimeType: string
    try {
      const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body
      const profileUrl = body?.profileUrl

      if (profileUrl && typeof profileUrl === 'string') {
        const username = extractXUsername(profileUrl)
        if (!username) {
          res.status(400).json({ error: 'Invalid X profile URL. Use https://x.com/username or https://twitter.com/username' })
          return
        }
        try {
          const avatar = await fetchXProfileImage(username)
          imageBase64 = avatar.base64
          mimeType = avatar.mimeType
        } catch (e) {
          const msg = e instanceof Error ? e.message : 'Failed to fetch X profile picture'
          res.status(400).json({ error: msg })
          return
        }
      } else {
        imageBase64 = body?.imageBase64
        mimeType = body?.mimeType || 'image/jpeg'
        if (!imageBase64 || typeof imageBase64 !== 'string') {
          res.status(400).json({ error: 'Provide imageBase64 (upload) or profileUrl (X profile)' })
          return
        }
      }
    } catch {
      res.status(400).json({ error: 'Invalid JSON body' })
      return
    }

    const decodedSize = Math.ceil((imageBase64.length * 3) / 4)
    if (decodedSize > MAX_USER_IMAGE_SIZE_BYTES) {
      res.status(400).json({ error: 'Image too large' })
      return
    }

    const clientIp = getClientIp(req)
    const userKey = hashUserKey(clientIp)
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(supabaseUrl!, supabaseKey!)
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_HOURS * 60 * 60 * 1000).toISOString()
    const { count, error: countError } = await supabase
      .from(RATE_LIMIT_TABLE)
      .select('*', { count: 'exact', head: true })
      .eq('user_key', userKey)
      .gte('created_at', windowStart)
    if (countError) {
      console.error('Rate limit count error:', countError)
      res.status(500).json({ error: 'Could not check generation limit. Try again.' })
      return
    }
    if ((count ?? 0) >= MAX_GENERATIONS_PER_USER) {
      res.status(429).json({
        error: `Limit reached. You can generate up to ${MAX_GENERATIONS_PER_USER} times per ${RATE_LIMIT_WINDOW_HOURS} hours. Try again later.`,
      })
      return
    }

    try {
      writeGcpKey()
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'GCP key setup failed'
      res.status(500).json({ error: msg })
      return
    }

    // gemini-3-pro-image-preview requires 'global' region
    const location = 'global'

    let baseImage: { base64: string; mimeType: string }
    try {
      baseImage = await getBaseImageBase64()
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Base image load failed'
      res.status(500).json({ error: msg })
      return
    }

    const { GoogleGenAI } = await import('@google/genai')
    const ai = new GoogleGenAI({
      vertexai: true,
      project,
      location: String(location),
    })

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: [
        {
          role: 'user',
          parts: [
            { text: PFP_PROMPT },
            { text: 'FIRST IMAGE - This is the character to keep (use their face and identity):' },
            { inlineData: { mimeType, data: imageBase64 } },
            { text: 'SECOND IMAGE - This is the pose and green glow reference only:' },
            { inlineData: { mimeType: baseImage.mimeType, data: baseImage.base64 } },
          ],
        },
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    })

    const resCandidates = (response as { candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { data?: string | Uint8Array } }> } }> }).candidates
    const parts = resCandidates?.[0]?.content?.parts
    let imageBuffer: Buffer | null = null
    if (parts) {
      for (const part of parts) {
        const data = part.inlineData?.data
        if (data != null) {
          imageBuffer = Buffer.isBuffer(data) ? data : Buffer.from(data as string, typeof data === 'string' ? 'base64' : undefined)
          break
        }
      }
    }
    if (!imageBuffer || imageBuffer.length === 0) {
      res.status(500).json({ error: 'No image in response', detail: 'No inlineData part in candidate' })
      return
    }

    // Debug: log what URL we're using
    console.log('Supabase upload - URL:', supabaseUrl, 'Bucket:', GENERATED_BUCKET)
    const fileName = `${randomUUID()}.png`
    const storagePath = `${GENERATED_PREFIX}${fileName}`
    const { error: uploadError } = await supabase.storage
      .from(GENERATED_BUCKET)
      .upload(storagePath, imageBuffer, { contentType: 'image/png', upsert: true })
    if (uploadError) {
      const supabaseMsg = uploadError.message ?? String(uploadError)
      const hint =
        supabaseMsg.toLowerCase().includes('bucket') || supabaseMsg.toLowerCase().includes('not found')
          ? `Bucket "${GENERATED_BUCKET}" was not found. In Supabase Dashboard → Storage, ensure a bucket named "${GENERATED_BUCKET}" exists in the same project as SUPABASE_URL. Your SUPABASE_URL project ref: ${supabaseUrl?.replace(/^https?:\/\//, '').split('.')[0] ?? 'unknown'}.`
          : ''
      res.status(500).json({
        error: supabaseMsg,
        detail: hint || `Upload failed to bucket "${GENERATED_BUCKET}", path "${storagePath}".`,
        bucket: GENERATED_BUCKET,
        path: storagePath,
        supabaseProject: supabaseUrl ? supabaseUrl.replace(/^https?:\/\//, '').split('.')[0] : undefined,
      })
      return
    }
    const { data: urlData } = supabase.storage.from(GENERATED_BUCKET).getPublicUrl(storagePath)
    const { error: insertErr } = await supabase.from(RATE_LIMIT_TABLE).insert({ user_key: userKey })
    if (insertErr) console.error('Rate limit insert failed (table may not exist):', insertErr)
    res.status(200).json({ url: urlData.publicUrl })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    const is429 =
      msg.includes('429') ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.toLowerCase().includes('resource exhausted')
    if (is429) {
      res.status(429).json({ error: 'Quota limit reached. Please try again in 5 minutes.' })
      return
    }
    console.error('generate-pfp error:', e)
    // Return detailed error so frontend can show what went wrong
    const supabaseUrlForError = envStr('SUPABASE_URL')
    const isBucketError = msg.toLowerCase().includes('bucket') || msg.toLowerCase().includes('not found')
    res.status(500).json({
      error: msg,
      detail: isBucketError
        ? `Check Supabase Dashboard → Storage. Bucket "${GENERATED_BUCKET}" must exist. SUPABASE_URL project: ${supabaseUrlForError?.replace(/^https?:\/\//, '').split('.')[0] ?? 'unknown'}.`
        : 'Unexpected error. Check the terminal for details.',
      bucket: GENERATED_BUCKET,
      supabaseProject: supabaseUrlForError ? supabaseUrlForError.replace(/^https?:\/\//, '').split('.')[0] : undefined,
    })
  }
}
