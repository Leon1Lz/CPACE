import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getCertificationCourseBySlug } from "@/data/certification-courses"
import { mapProgramToCourse } from "@/lib/certification-programs"
import {
  fetchGoogleFormSchema,
  resolveProgramGoogleFormUrlsAsync,
  submitGoogleFormRegistration,
} from "@/lib/google-form-connector"
import { getClientIp, rateLimitDistributed } from "@/lib/rate-limit"

const submitRegistrationSchema = z.object({
  emailAddress: z.string().trim().email("Please enter a valid email address.").max(254).optional(),
  answers: z.record(
    z.string(),
    z.union([
      z.string().max(2000),
      z.array(z.string().max(2000)).max(20),
    ])
  ),
})

async function loadCourseForSlug(slug: string) {
  const normalized = slug.toLowerCase().trim()
  const dbRecord = await prisma.certificationProgram
    .findFirst({
      where: {
        OR: [{ slug: normalized }, { aliases: { has: normalized } }],
      },
    })
    .catch(() => null)

  if (dbRecord) {
    return mapProgramToCourse(dbRecord)
  }
  return getCertificationCourseBySlug(normalized) || null
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const course = await loadCourseForSlug(id)
    const urls = await resolveProgramGoogleFormUrlsAsync(id, course)

    if (!urls) {
      return NextResponse.json(
        { error: "No connected Google Form is configured for this program." },
        { status: 404 }
      )
    }

    const schema = await fetchGoogleFormSchema(urls.viewformUrl, urls.externalUrl)

    return NextResponse.json({
      formTitle: schema.formTitle,
      externalUrl: schema.externalUrl,
      collectsEmail: schema.collectsEmail,
      confirmationMessage: schema.confirmationMessage,
      sections: schema.sections,
    })
  } catch (error) {
    console.error("Failed to load connected Google Form schema:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load registration form fields right now.",
      },
      { status: 502 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const limit = await rateLimitDistributed(
      `cert-register:${getClientIp(request)}`,
      10,
      15 * 60 * 1000
    )
    if (!limit.success) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please wait a few minutes and try again." },
        { status: 429 }
      )
    }

    const { id } = await params
    const course = await loadCourseForSlug(id)
    const urls = await resolveProgramGoogleFormUrlsAsync(id, course)

    if (!urls) {
      return NextResponse.json(
        { error: "No connected Google Form is configured for this program." },
        { status: 404 }
      )
    }

    const parsedBody = submitRegistrationSchema.safeParse(await request.json())
    if (!parsedBody.success) {
      const firstIssue = parsedBody.error.issues[0]?.message || "Invalid registration details."
      return NextResponse.json({ error: firstIssue }, { status: 400 })
    }

    const result = await submitGoogleFormRegistration(
      urls.viewformUrl,
      urls.externalUrl,
      parsedBody.data
    )

    return NextResponse.json({
      success: true,
      confirmationMessage: result.confirmationMessage,
    })
  } catch (error) {
    console.error("Google Form registration submission error:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to submit registration form. Please try again.",
      },
      { status: 400 }
    )
  }
}
