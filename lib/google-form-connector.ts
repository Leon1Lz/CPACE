import { getCertificationCourseBySlug, type CertificationCourse } from "@/data/certification-courses"

export type GoogleFormItemType =
  | "info"
  | "short_text"
  | "paragraph"
  | "radio"
  | "dropdown"
  | "checkbox"

export interface GoogleFormFieldItem {
  id: string
  title: string
  description: string | null
  type: GoogleFormItemType
  entryId?: string
  required: boolean
  options?: string[]
}

export interface GoogleFormSection {
  index: number
  title: string
  description: string | null
  items: GoogleFormFieldItem[]
}

export interface GoogleFormSchema {
  formTitle: string
  viewformUrl: string
  actionUrl: string
  externalUrl: string
  collectsEmail: boolean
  confirmationMessage: string
  fbzx: string
  sections: GoogleFormSection[]
}

export const KNOWN_PROGRAM_GOOGLE_FORMS: Record<
  string,
  { viewformUrl: string; externalUrl: string }
> = {
  cfms: {
    viewformUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSfmOq4M7uZHqQWICVLQMR_JC2DZnJIDhGBc1LECVEMOZqYZ4A/viewform",
    externalUrl: "https://bit.ly/cfmsbycpace",
  },
  cmms: {
    viewformUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLScIDteZMgEAHs5lkqjSJ_Z67ZC9d32dWxe0WNYS3PLAFuvqSg/viewform",
    externalUrl: "https://bit.ly/cmmsbycpace",
  },
  coms: {
    viewformUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSdFJju0lOhsCJZ0d6biHfT-CcsmNv0sx8DEZoT2T1wCnVh_OA/viewform",
    externalUrl: "https://bit.ly/comsbycpace",
  },
  chms: {
    viewformUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLScjI-gBOwQuewWDMJcs0Z5MF2lPnJhGt9bOKS3JCgR3Rg741Q/viewform",
    externalUrl: "https://bit.ly/chmsbycpace",
  },
  "labor-law-lecture": {
    viewformUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSeCkcMdnAEQqvQXd75mCOKad0t_ZzdDOfFhoYcyR-U_uvRksA/viewform",
    externalUrl: "https://bit.ly/chraonlinereview",
  },
  lll: {
    viewformUrl:
      "https://docs.google.com/forms/d/e/1FAIpQLSeCkcMdnAEQqvQXd75mCOKad0t_ZzdDOfFhoYcyR-U_uvRksA/viewform",
    externalUrl: "https://bit.ly/chraonlinereview",
  },
}

const schemaCache = new Map<string, { schema: GoogleFormSchema; expiresAt: number }>()
const shortLinkCache = new Map<string, string>()

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
}

export function normalizeGoogleViewformUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null
  try {
    const parsed = new URL(rawUrl)
    if (
      parsed.hostname === "docs.google.com" &&
      parsed.pathname.includes("/forms/")
    ) {
      const cleanPath = parsed.pathname.replace(/\/(formResponse|closedform)$/, "/viewform")
      return `https://docs.google.com${cleanPath}`
    }
  } catch {
    // ignore invalid URL
  }
  return null
}

function isAllowedShortFormUrl(rawUrl?: string): boolean {
  if (!rawUrl) return false
  try {
    const parsed = new URL(rawUrl)
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "bit.ly" || parsed.hostname === "forms.gle")
    )
  } catch {
    return false
  }
}

export function resolveProgramGoogleFormUrls(
  slug: string,
  course?: Partial<CertificationCourse> | null
): { viewformUrl: string; externalUrl: string } | null {
  const normalizedSlug = slug.toLowerCase().trim()
  const staticDefault = getCertificationCourseBySlug(normalizedSlug)
  const preset =
    KNOWN_PROGRAM_GOOGLE_FORMS[normalizedSlug] ||
    (course?.slug ? KNOWN_PROGRAM_GOOGLE_FORMS[course.slug.toLowerCase()] : undefined)

  const configuredGoogleForm = course?.examFormat?.googleFormUrl

  const viewformUrl =
    normalizeGoogleViewformUrl(configuredGoogleForm) ||
    normalizeGoogleViewformUrl(course?.embedFormUrl) ||
    normalizeGoogleViewformUrl(staticDefault?.embedFormUrl) ||
    normalizeGoogleViewformUrl(course?.registerUrl) ||
    preset?.viewformUrl ||
    null

  if (!viewformUrl) return null

  const externalUrl =
    (configuredGoogleForm?.startsWith("http") ? configuredGoogleForm : undefined) ||
    course?.externalFormUrl ||
    staticDefault?.externalFormUrl ||
    preset?.externalUrl ||
    viewformUrl

  return { viewformUrl, externalUrl }
}

export async function resolveProgramGoogleFormUrlsAsync(
  slug: string,
  course?: Partial<CertificationCourse> | null
): Promise<{ viewformUrl: string; externalUrl: string } | null> {
  const direct = resolveProgramGoogleFormUrls(slug, course)
  if (direct) {
    // Wait: if Admin explicitly configured a new short link in examFormat.googleFormUrl, prefer resolving it
    const customShort = course?.examFormat?.googleFormUrl
    if (!customShort || normalizeGoogleViewformUrl(customShort)) {
      return direct
    }
  }

  const candidateShortUrl =
    course?.examFormat?.googleFormUrl ||
    (course?.registerUrl?.startsWith("http") ? course.registerUrl : undefined)

  if (candidateShortUrl && isAllowedShortFormUrl(candidateShortUrl)) {
    const cached = shortLinkCache.get(candidateShortUrl)
    if (cached) {
      return { viewformUrl: cached, externalUrl: candidateShortUrl }
    }
    try {
      const res = await fetch(candidateShortUrl, { redirect: "follow" })
      const resolvedViewform = normalizeGoogleViewformUrl(res.url)
      if (resolvedViewform) {
        shortLinkCache.set(candidateShortUrl, resolvedViewform)
        return { viewformUrl: resolvedViewform, externalUrl: candidateShortUrl }
      }
    } catch {
      // fall back to direct preset if available
    }
  }

  return direct
}

function mapGoogleType(typeCode: number): GoogleFormItemType | null {
  switch (typeCode) {
    case 0:
      return "short_text"
    case 1:
      return "paragraph"
    case 2:
      return "radio"
    case 3:
      return "dropdown"
    case 4:
      return "checkbox"
    case 6:
      return "info"
    default:
      return null
  }
}

export function parseGoogleFormHtml(
  html: string,
  viewformUrl: string,
  externalUrl: string
): GoogleFormSchema {
  const match = html.match(/FB_PUBLIC_LOAD_DATA_\s*=\s*(\[[\s\S]*?\]);\s*<\/script>/)
  if (!match) {
    throw new Error("Unable to parse Google Form structure")
  }

  const data = JSON.parse(match[1])
  const formTitle = String(data?.[1]?.[8] || "Online Registration")
  const formDescription = data?.[1]?.[0] ? String(data[1][0]) : null
  const confirmationMessage = String(
    data?.[1]?.[2]?.[0] ||
      "Thank you for completing your registration with CPACE Philippines. Please check your email inbox (and spam/junk folder) for your confirmation and payment instructions."
  )

  const emailMode = data?.[1]?.[10]?.[6]
  const collectsEmail =
    emailMode === 2 ||
    emailMode === 3 ||
    html.includes('type="email"') ||
    html.includes('name="emailAddress"')

  const fbzx =
    html.match(/name="fbzx"\s+value="([^"]+)"/)?.[1] ||
    html.match(/data-shuffle-seed="([^"]+)"/)?.[1] ||
    ""

  const actionMatch = html.match(/<form[^>]+action="([^"]+formResponse)"/)
  const actionUrl =
    actionMatch?.[1] || viewformUrl.replace(/\/viewform(\?.*)?$/, "/formResponse")

  const rawItems: any[] = Array.isArray(data?.[1]?.[1]) ? data[1][1] : []

  const sections: GoogleFormSection[] = [
    {
      index: 0,
      title: formTitle,
      description: formDescription,
      items: [],
    },
  ]

  for (const raw of rawItems) {
    if (!Array.isArray(raw)) continue
    const itemId = String(raw[0] ?? "")
    const title = String(raw[1] ?? "").trim()
    const description = raw[2] ? String(raw[2]).trim() : null
    const typeCode = Number(raw[3])

    if (typeCode === 8) {
      sections.push({
        index: sections.length,
        title: title || `Section ${sections.length + 1}`,
        description,
        items: [],
      })
      continue
    }

    const mappedType = mapGoogleType(typeCode)
    if (!mappedType) continue

    const currentSection = sections[sections.length - 1]

    if (mappedType === "info") {
      currentSection.items.push({
        id: itemId,
        title,
        description,
        type: "info",
        required: false,
      })
      continue
    }

    const questionMeta = raw[4]?.[0]
    if (!Array.isArray(questionMeta)) continue

    const entryId = String(questionMeta[0] ?? "")
    if (!entryId) continue

    const required = questionMeta[2] === 1
    const rawOptions: any[] | undefined = Array.isArray(questionMeta[1])
      ? questionMeta[1]
      : undefined
    const options = rawOptions
      ?.map(opt =>
        Array.isArray(opt) && opt[0] !== null && opt[0] !== undefined
          ? String(opt[0])
          : ""
      )
      .filter(Boolean)

    currentSection.items.push({
      id: itemId,
      title,
      description,
      type: mappedType,
      entryId,
      required,
      ...(options && options.length > 0 ? { options } : {}),
    })
  }

  return {
    formTitle,
    viewformUrl,
    actionUrl,
    externalUrl,
    collectsEmail,
    confirmationMessage,
    fbzx,
    sections: sections.filter(s => s.items.length > 0 || s.index === 0),
  }
}

export async function fetchGoogleFormSchema(
  viewformUrl: string,
  externalUrl: string
): Promise<GoogleFormSchema> {
  try {
    const res = await fetch(viewformUrl, {
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    })
    if (!res.ok) {
      throw new Error(`Google Form returned HTTP ${res.status}`)
    }
    const html = await res.text()
    const parsed = parseGoogleFormHtml(html, viewformUrl, externalUrl)
    schemaCache.set(viewformUrl, {
      schema: parsed,
      expiresAt: Date.now() + 5 * 60 * 1000,
    })
    return parsed
  } catch (error) {
    const cached = schemaCache.get(viewformUrl)
    if (cached) {
      return cached.schema
    }
    throw error
  }
}

function appendSectionAnswers(
  params: URLSearchParams,
  section: GoogleFormSection,
  answers: Record<string, string | string[]>
) {
  for (const item of section.items) {
    if (!item.entryId) continue
    const val = answers[item.entryId]
    if (val === undefined || val === null) continue

    if (item.type === "checkbox") {
      const list = Array.isArray(val) ? val : [val]
      for (const entryVal of list) {
        if (String(entryVal).trim()) {
          params.append(`entry.${item.entryId}`, String(entryVal))
        }
      }
    } else {
      const strVal = Array.isArray(val) ? val[0] ?? "" : String(val)
      if (strVal.trim()) {
        params.set(`entry.${item.entryId}`, strVal.trim())
      }
    }
  }
}

export async function submitGoogleFormRegistration(
  viewformUrl: string,
  externalUrl: string,
  payload: {
    emailAddress?: string
    answers: Record<string, string | string[]>
  }
): Promise<{ confirmationMessage: string }> {
  const schema = await fetchGoogleFormSchema(viewformUrl, externalUrl)

  if (schema.collectsEmail) {
    const email = (payload.emailAddress || "").trim()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("Please enter a valid email address.")
    }
  }

  for (const section of schema.sections) {
    for (const item of section.items) {
      if (!item.required || !item.entryId) continue
      const ans = payload.answers[item.entryId]
      const isEmpty =
        ans === undefined ||
        ans === null ||
        (Array.isArray(ans)
          ? ans.filter(v => String(v).trim()).length === 0
          : String(ans).trim() === "")
      if (isEmpty) {
        throw new Error(`Please complete the required field: "${item.title}"`)
      }
    }
  }

  let currentFbzx = schema.fbzx
  let partialResponse = JSON.stringify([null, null, currentFbzx])
  const totalSections = schema.sections.length

  for (let pageIdx = 0; pageIdx < totalSections - 1; pageIdx++) {
    const stepParams = new URLSearchParams()
    if (pageIdx === 0 && schema.collectsEmail && payload.emailAddress) {
      stepParams.set("emailAddress", payload.emailAddress.trim())
    }
    appendSectionAnswers(stepParams, schema.sections[pageIdx], payload.answers)

    const pageHistorySoFar = Array.from({ length: pageIdx + 1 }, (_, i) => i).join(",")
    stepParams.set("fvv", "1")
    stepParams.set("partialResponse", partialResponse)
    stepParams.set("pageHistory", pageHistorySoFar)
    stepParams.set("fbzx", currentFbzx)
    stepParams.set("continue", "1")

    const stepRes = await fetch(schema.actionUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        Referer: schema.viewformUrl,
      },
      body: stepParams.toString(),
    })

    if (!stepRes.ok) {
      throw new Error(`Google Form step transition failed (HTTP ${stepRes.status})`)
    }

    const stepHtml = await stepRes.text()
    const nextPartialRaw = stepHtml.match(
      /name="partialResponse"\s+value="([^"]+)"/
    )?.[1]
    if (!nextPartialRaw) {
      throw new Error(
        "Google Form could not validate Step 1 (Email & Data Privacy Consent). Please verify your email and consent selections."
      )
    }
    partialResponse = decodeHtmlEntities(nextPartialRaw)

    const nextFbzx = stepHtml.match(/name="fbzx"\s+value="([^"]+)"/)?.[1]
    if (nextFbzx) {
      currentFbzx = nextFbzx
    }
  }

  const finalParams = new URLSearchParams()
  if (totalSections === 1 && schema.collectsEmail && payload.emailAddress) {
    finalParams.set("emailAddress", payload.emailAddress.trim())
  }
  appendSectionAnswers(
    finalParams,
    schema.sections[totalSections - 1],
    payload.answers
  )

  const fullPageHistory = Array.from({ length: totalSections }, (_, i) => i).join(",")
  finalParams.set("fvv", "1")
  finalParams.set("partialResponse", partialResponse)
  finalParams.set("pageHistory", fullPageHistory)
  finalParams.set("fbzx", currentFbzx)
  finalParams.set("submissionTimestamp", "-1")

  const finalRes = await fetch(schema.actionUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Referer: schema.viewformUrl,
    },
    body: finalParams.toString(),
  })

  const finalHtml = await finalRes.text()
  const stillShowingForm = finalHtml.includes('id="mG61Hd"')
  if (!finalRes.ok || stillShowingForm) {
    throw new Error(
      "Google Forms could not accept one or more answers. Please double-check all required fields and try again."
    )
  }

  return {
    confirmationMessage: schema.confirmationMessage,
  }
}
