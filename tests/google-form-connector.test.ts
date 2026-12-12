import { describe, expect, it } from "vitest"
import {
  normalizeGoogleViewformUrl,
  parseGoogleFormHtml,
  resolveProgramGoogleFormUrls,
  sanitizeGoogleFormRichHtml,
} from "@/lib/google-form-connector"

describe("google-form-connector", () => {
  it("normalizes embedded Google Form URLs to clean viewform URLs", () => {
    expect(
      normalizeGoogleViewformUrl(
        "https://docs.google.com/forms/d/e/1FAIpQLScjI-gBOwQuewWDMJcs0Z5MF2lPnJhGt9bOKS3JCgR3Rg741Q/viewform?embedded=true"
      )
    ).toBe(
      "https://docs.google.com/forms/d/e/1FAIpQLScjI-gBOwQuewWDMJcs0Z5MF2lPnJhGt9bOKS3JCgR3Rg741Q/viewform"
    )
  })

  it("resolves Google Form URLs for all 5 official programs", () => {
    for (const slug of ["cfms", "cmms", "coms", "chms", "labor-law-lecture", "lll"]) {
      const resolved = resolveProgramGoogleFormUrls(slug)
      expect(resolved?.viewformUrl).toContain("docs.google.com/forms/d/e/")
      expect(resolved?.externalUrl).toContain("https://bit.ly/")
    }
  })

  it("parses multi-section Google Form HTML with email collection, checkboxes, and dropdowns", () => {
    const mockData = [
      null,
      [
        null,
        [
          [302129309, "Data Privacy Act of 2012", "Privacy description", 6],
          [
            233123332,
            "Data Privacy Consent",
            null,
            4,
            [[1509116543, [["Agree 1"], ["Agree 2"]], 1]],
          ],
          [380677350, "CHMS Online Registration", "Please use proper case.", 8],
          [
            278730393,
            "Title",
            null,
            3,
            [[884972995, [["Mr."], ["Ms."]], 1]],
          ],
          [2025937742, "Last Name", null, 0, [[26531910, null, 1]]],
        ],
        ["Thank you for registering!"],
        null,
        null,
        null,
        null,
        null,
        "Certified Hospitality Management Specialist (CHMS)™",
        null,
        [null, null, null, 2, null, null, 3],
      ],
    ]

    const html = `
      <html>
        <body>
          <form action="https://docs.google.com/forms/d/e/TEST_ID/formResponse" method="POST">
            <input type="hidden" name="fbzx" value="987654321" />
          </form>
          <script>var FB_PUBLIC_LOAD_DATA_ = ${JSON.stringify(mockData)};</script>
        </body>
      </html>
    `

    const parsed = parseGoogleFormHtml(
      html,
      "https://docs.google.com/forms/d/e/TEST_ID/viewform",
      "https://bit.ly/chmsbycpace"
    )

    expect(parsed.formTitle).toBe("Certified Hospitality Management Specialist (CHMS)™")
    expect(parsed.collectsEmail).toBe(true)
    expect(parsed.fbzx).toBe("987654321")
    expect(parsed.confirmationMessage).toBe("Thank you for registering!")
    expect(parsed.sections).toHaveLength(2)
    expect(parsed.sections[0].items).toHaveLength(2)
    expect(parsed.sections[0].items[1].type).toBe("checkbox")
    expect(parsed.sections[1].items).toHaveLength(2)
    expect(parsed.sections[1].items[0].type).toBe("dropdown")
    expect(parsed.sections[1].items[1].entryId).toBe("26531910")
  })

  it("preserves bold paragraphs, line breaks, and links while stripping unsafe HTML", () => {
    const rawRichHtml =
      '<p dir="ltr"><span style="font-weight:700">Welcome to CFMS</span>®<span style="font-weight:700"> Online Registration!</span></p>' +
      '<p><span>Examinees obtain their CFMS</span><span>™</span><span> designation.</span></p>' +
      '<p><b>WHO ARE QUALIFIED?</b></p>' +
      '<p><b>Category A</b> - Graduates of Finance.<br><br><b>DATE OF EXAMINATION:</b><br>January 16, 2027</p>' +
      '<p>https://bit.ly/cfmsinfosheet</p>' +
      '<script>alert(1)</script><a href="javascript:alert(1)">bad</a>'

    const sanitized = sanitizeGoogleFormRichHtml(rawRichHtml)
    expect(sanitized).toContain("<p><strong>Welcome to CFMS</strong>®<strong> Online Registration!</strong></p>")
    expect(sanitized).toContain("CFMS® designation.")
    expect(sanitized).toContain("<p><strong>WHO ARE QUALIFIED?</strong></p>")
    expect(sanitized).toContain("<strong>Category A</strong>")
    expect(sanitized).toContain("<br /><br /><strong>DATE OF EXAMINATION:</strong><br />January 16, 2027")
    expect(sanitized).toContain('<a href="https://bit.ly/cfmsinfosheet" target="_blank" rel="noopener noreferrer">https://bit.ly/cfmsinfosheet</a>')
    expect(sanitized).not.toContain("<script")
    expect(sanitized).not.toContain("javascript:")
  })
})
