"use client"

import { use, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Header } from "@/components/layout/header"
import { Footer } from "@/components/layout/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  FileCheck2,
  Loader2,
  Mail,
  Phone,
  Search,
  ShieldCheck,
  X,
} from "lucide-react"
import {
  getCertificationCourseBySlug,
  type CertificationCourse,
} from "@/data/certification-courses"
import type {
  GoogleFormFieldItem,
  GoogleFormSection,
} from "@/lib/google-form-connector"

interface ConnectedFormResponse {
  formTitle: string
  externalUrl: string
  collectsEmail: boolean
  confirmationMessage: string
  sections: GoogleFormSection[]
}

interface RegisterThemePalette {
  navHover: string
  iconText: string
  heroBg: string
  orb1: string
  orb2: string
  pill: string
  accentText: string
  brochureLink: string
  focusRing: string
  selectedOption: string
  selectedCard: string
  stepCurrent: string
  stepDone: string
  successIconBox: string
  successBadge: string
  nextStepsBox: string
  inputAccent: string
}

function getRegisterTheme(gradient: string): RegisterThemePalette {
  if (gradient.includes("orange") || gradient.includes("amber")) {
    return {
      navHover: "hover:text-orange-700",
      iconText: "text-orange-600",
      heroBg: "from-slate-950 via-gray-900 to-orange-950",
      orb1: "bg-orange-500/15",
      orb2: "bg-amber-500/15",
      pill: "bg-orange-500/20 border-orange-400/30 text-orange-300",
      accentText: "text-orange-400",
      brochureLink: "text-orange-300",
      focusRing: "border-orange-500 ring-2 ring-orange-500/20",
      selectedOption: "bg-orange-50 text-orange-800 font-semibold",
      selectedCard: "border-orange-400 bg-orange-50/60 shadow-xs",
      stepCurrent: "bg-orange-600 text-white shadow-sm",
      stepDone: "bg-orange-100 text-orange-700",
      successIconBox: "bg-orange-100 text-orange-600",
      successBadge: "bg-orange-50 text-orange-700 border border-orange-200",
      nextStepsBox: "bg-orange-50/70 border-orange-200 text-orange-950",
      inputAccent: "accent-orange-600",
    }
  }
  if (gradient.includes("blue") || gradient.includes("cyan") || gradient.includes("indigo")) {
    return {
      navHover: "hover:text-blue-700",
      iconText: "text-blue-600",
      heroBg: "from-slate-950 via-gray-900 to-blue-950",
      orb1: "bg-blue-500/15",
      orb2: "bg-cyan-500/15",
      pill: "bg-blue-500/20 border-blue-400/30 text-blue-300",
      accentText: "text-cyan-400",
      brochureLink: "text-cyan-300",
      focusRing: "border-blue-600 ring-2 ring-blue-600/20",
      selectedOption: "bg-blue-50 text-blue-800 font-semibold",
      selectedCard: "border-blue-500 bg-blue-50/60 shadow-xs",
      stepCurrent: "bg-blue-600 text-white shadow-sm",
      stepDone: "bg-blue-100 text-blue-700",
      successIconBox: "bg-blue-100 text-blue-600",
      successBadge: "bg-blue-50 text-blue-700 border border-blue-200",
      nextStepsBox: "bg-blue-50/70 border-blue-200 text-blue-950",
      inputAccent: "accent-blue-600",
    }
  }
  if (gradient.includes("violet") || gradient.includes("purple")) {
    return {
      navHover: "hover:text-violet-700",
      iconText: "text-violet-600",
      heroBg: "from-slate-950 via-gray-900 to-violet-950",
      orb1: "bg-violet-500/15",
      orb2: "bg-purple-500/15",
      pill: "bg-violet-500/20 border-violet-400/30 text-violet-300",
      accentText: "text-violet-400",
      brochureLink: "text-violet-300",
      focusRing: "border-violet-600 ring-2 ring-violet-600/20",
      selectedOption: "bg-violet-50 text-violet-800 font-semibold",
      selectedCard: "border-violet-500 bg-violet-50/60 shadow-xs",
      stepCurrent: "bg-violet-600 text-white shadow-sm",
      stepDone: "bg-violet-100 text-violet-700",
      successIconBox: "bg-violet-100 text-violet-600",
      successBadge: "bg-violet-50 text-violet-700 border border-violet-200",
      nextStepsBox: "bg-violet-50/70 border-violet-200 text-violet-950",
      inputAccent: "accent-violet-600",
    }
  }
  return {
    navHover: "hover:text-emerald-700",
    iconText: "text-emerald-600",
    heroBg: "from-slate-950 via-gray-900 to-emerald-950",
    orb1: "bg-emerald-500/15",
    orb2: "bg-teal-500/15",
    pill: "bg-emerald-500/20 border-emerald-400/30 text-emerald-300",
    accentText: "text-emerald-400",
    brochureLink: "text-emerald-300",
    focusRing: "border-emerald-600 ring-2 ring-emerald-600/20",
    selectedOption: "bg-emerald-50 text-emerald-800 font-semibold",
    selectedCard: "border-emerald-500 bg-emerald-50/60 shadow-xs",
    stepCurrent: "bg-emerald-700 text-white shadow-sm",
    stepDone: "bg-emerald-100 text-emerald-700",
    successIconBox: "bg-emerald-100 text-emerald-600",
    successBadge: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    nextStepsBox: "bg-emerald-50/70 border-emerald-200 text-emerald-950",
    inputAccent: "accent-emerald-700",
  }
}

function normalizeDisplayHeading(text: string): string {
  return text
    .replace(/\(CFMS\)™/g, "(CFMS)®")
    .replace(/CFMS™/g, "CFMS®")
    .replace(/\(CMMS\)™/g, "(CMMS)®")
    .replace(/CMMS™/g, "CMMS®")
    .replace(/\(COMS\)™/g, "(COMS)®")
    .replace(/COMS™/g, "COMS®")
    .replace(/CHRA™/g, "CHRA®")
}

function formatTrademarkText(text: string) {
  if (!text.includes("™")) return text
  const parts = text.split("™")
  return parts.map((part, idx) => (
    <span key={idx}>
      {part}
      {idx < parts.length - 1 && (
        <span className="text-[0.75em] relative -top-[0.18em]">™</span>
      )}
    </span>
  ))
}

function SearchableSelect({
  value,
  options,
  placeholder,
  theme,
  onChange,
}: {
  value: string
  options: string[]
  placeholder: string
  theme: RegisterThemePalette
  onChange: (val: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleOutside(e: MouseEvent | TouchEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleOutside)
    document.addEventListener("touchstart", handleOutside, { passive: true })
    return () => {
      document.removeEventListener("mousedown", handleOutside)
      document.removeEventListener("touchstart", handleOutside)
    }
  }, [])

  const primaryOthersOption = useMemo(
    () => options.find(opt => /^\*?\*?others?\b/i.test(opt.trim())) || null,
    [options]
  )

  const orderedOptions = useMemo(() => {
    const othersOpts = options.filter(opt => /^\*?\*?others?\b/i.test(opt.trim()))
    if (othersOpts.length === 0) return options
    const rest = options.filter(opt => !/^\*?\*?others?\b/i.test(opt.trim()))
    return [...othersOpts, ...rest]
  }, [options])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return orderedOptions.slice(0, 120)
    return orderedOptions.filter(opt => opt.toLowerCase().includes(q)).slice(0, 120)
  }, [orderedOptions, query])

  const totalMatches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return orderedOptions.length
    return orderedOptions.filter(opt => opt.toLowerCase().includes(q)).length
  }, [orderedOptions, query])

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        className={`w-full min-h-12 sm:min-h-11 flex items-center justify-between gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-base sm:text-sm text-left transition-all ${
          open ? theme.focusRing : "border-slate-200 hover:border-slate-300"
        }`}
      >
        <span
          className={
            value
              ? "text-slate-900 font-medium truncate"
              : "text-slate-400 truncate"
          }
        >
          {value || placeholder}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={e => {
                e.stopPropagation()
                onChange("")
                setQuery("")
              }}
              onKeyDown={e => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation()
                  onChange("")
                  setQuery("")
                }
              }}
              className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600"
              title="Clear selection"
            >
              <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {open && (
        <>
          {/* Mobile Backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="sm:hidden fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[1px]"
          />

          <div className="max-sm:fixed max-sm:inset-x-3 max-sm:top-16 max-sm:z-50 sm:absolute sm:z-40 sm:mt-1.5 sm:w-full rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex sm:hidden items-center justify-between px-3.5 pt-3 pb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Select School / University
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="Close school picker"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={`Search ${options.length.toLocaleString()} schools...`}
                  className="pl-9 h-11 sm:h-9 bg-white rounded-xl text-base sm:text-sm"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 px-1">
                {query.trim()
                  ? `Found ${totalMatches.toLocaleString()} matching school${
                      totalMatches === 1 ? "" : "s"
                    }`
                  : `Showing top ${Math.min(
                      120,
                      options.length
                    )} of ${options.length.toLocaleString()} — type your school name to filter`}
              </p>
            </div>
            <div className="max-h-[46dvh] sm:max-h-64 overflow-y-auto overscroll-contain py-1">
              {filtered.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-slate-500 space-y-3">
                  <p>
                    No matching school found. Select <strong>Others</strong> below and type your school name in the &ldquo;Others&rdquo; field.
                  </p>
                  {primaryOthersOption && (
                    <button
                      type="button"
                      onClick={() => {
                        onChange(primaryOthersOption)
                        setOpen(false)
                        setQuery("")
                      }}
                      className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-bold border transition-colors ${theme.selectedOption}`}
                    >
                      Select &ldquo;{primaryOthersOption}&rdquo;
                    </button>
                  )}
                </div>
              ) : (
                filtered.map(opt => {
                  const selected = value === opt
                  const isOthersRow = /^\*?\*?others?\b/i.test(opt.trim())
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        onChange(opt)
                        setOpen(false)
                        setQuery("")
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-3.5 py-3 sm:py-2.5 text-left text-sm transition-colors ${
                        isOthersRow ? "border-b border-slate-100 font-semibold " : ""
                      }${
                        selected
                          ? theme.selectedOption
                          : isOthersRow
                            ? "bg-amber-50/50 text-slate-900 hover:bg-amber-50"
                            : "text-slate-700 hover:bg-slate-50 active:bg-slate-100"
                      }`}
                    >
                      <span className="leading-snug">{opt}</span>
                      {selected && (
                        <Check className={`w-4 h-4 shrink-0 ${theme.iconText}`} />
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function inferMobileInputProps(title: string): {
  inputMode?: "tel" | "numeric" | "text"
  autoComplete?: string
  placeholder?: string
} {
  const t = title.toLowerCase()
  if (t.includes("mobile") || t.includes("phone")) {
    return { inputMode: "tel", autoComplete: "tel" }
  }
  if (t.includes("year graduated")) {
    return { inputMode: "numeric" }
  }
  if (t.includes("first name")) {
    return { autoComplete: "given-name" }
  }
  if (t.includes("last name")) {
    return { autoComplete: "family-name" }
  }
  if (t.includes("middle name")) {
    return {
      autoComplete: "additional-name",
      placeholder: "Leave blank if N/A",
    }
  }
  if (t === "suffix" || t.includes("suffix")) {
    return { placeholder: "Leave blank if N/A" }
  }
  if (t.includes("name of company")) {
    return { autoComplete: "organization" }
  }
  if (t.includes("position/designation")) {
    return { autoComplete: "organization-title" }
  }
  return {}
}

function isCandidateHalfWidth(item: GoogleFormFieldItem): boolean {
  if (
    item.type !== "short_text" &&
    !(item.type === "dropdown" && (item.options?.length || 0) <= 15)
  ) {
    return false
  }
  const t = item.title.toLowerCase()
  if (t.includes("complete address") || t.includes("**others") || t.startsWith("school (")) {
    return false
  }
  return (
    t === "title" ||
    t.includes("last name") ||
    t.includes("first name") ||
    t.includes("middle name") ||
    t === "suffix" ||
    t.includes("mobile number") ||
    t.includes("applicable degree") ||
    t.includes("bachelor's degree") ||
    t.includes("highest educational attainment") ||
    t.includes("year graduated") ||
    t.includes("name of company") ||
    t.includes("position/designation")
  )
}

/**
 * Pairs consecutive half-width fields side-by-side (sm:col-span-1).
 * Any unpaired half-width field immediately before a full-width field
 * automatically expands to sm:col-span-2 so there are never empty gaps.
 */
function computeSectionColSpans(items: GoogleFormFieldItem[]): Record<string, string> {
  const spans: Record<string, string> = {}
  let pendingHalfId: string | null = null

  for (const item of items) {
    if (isCandidateHalfWidth(item)) {
      if (pendingHalfId === null) {
        pendingHalfId = item.id
      } else {
        spans[pendingHalfId] = "sm:col-span-1"
        spans[item.id] = "sm:col-span-1"
        pendingHalfId = null
      }
    } else {
      if (pendingHalfId !== null) {
        spans[pendingHalfId] = "sm:col-span-2"
        pendingHalfId = null
      }
      spans[item.id] = "sm:col-span-2"
    }
  }

  if (pendingHalfId !== null) {
    spans[pendingHalfId] = "sm:col-span-2"
  }

  return spans
}

export default function CertificationRegistrationFormPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = use(params)
  const normalizedSlug = slug.toLowerCase().trim()

  const [course, setCourse] = useState<CertificationCourse | undefined>(() =>
    getCertificationCourseBySlug(normalizedSlug)
  )
  const [formSchema, setFormSchema] = useState<ConnectedFormResponse | null>(null)
  const [loadingSchema, setLoadingSchema] = useState(true)
  const [schemaError, setSchemaError] = useState<string | null>(null)

  const [currentStep, setCurrentStep] = useState(0)
  const [emailAddress, setEmailAddress] = useState("")
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [stepError, setStepError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submittedConfirmation, setSubmittedConfirmation] = useState<string | null>(null)

  const formCardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let mounted = true

    fetch("/api/certification-programs")
      .then(res => (res.ok ? res.json() : null))
      .then((list: CertificationCourse[] | null) => {
        if (!mounted || !Array.isArray(list)) return
        const matched = list.find(
          item =>
            item.slug.toLowerCase() === normalizedSlug ||
            item.aliases?.includes(normalizedSlug)
        )
        if (matched) setCourse(matched)
      })
      .catch(() => {})

    setLoadingSchema(true)
    setSchemaError(null)
    fetch(`/api/certification-programs/${encodeURIComponent(normalizedSlug)}/register`)
      .then(async res => {
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          throw new Error(data.error || "Unable to load registration form.")
        }
        return data as ConnectedFormResponse
      })
      .then(data => {
        if (!mounted) return
        setFormSchema(data)
      })
      .catch(err => {
        if (!mounted) return
        setSchemaError(
          err instanceof Error ? err.message : "Unable to load registration form."
        )
      })
      .finally(() => {
        if (mounted) setLoadingSchema(false)
      })

    return () => {
      mounted = false
    }
  }, [normalizedSlug])

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <div>
          <Header />
          <div className="max-w-3xl mx-auto px-4 py-28 text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <Award className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Registration Page Not Found
            </h1>
            <p className="text-slate-600">
              Return to CPACE Philippines&apos; official certification programs to select your registration form.
            </p>
            <div className="pt-2">
              <Link href="/services#certifications">
                <Button className="bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-semibold px-6">
                  View Certification Programs
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  const staticDefault = getCertificationCourseBySlug(course.slug)
  const externalFormUrl =
    formSchema?.externalUrl ||
    course.externalFormUrl ||
    staticDefault?.externalFormUrl ||
    (course.registerUrl.startsWith("http")
      ? course.registerUrl
      : "https://bit.ly/cpaceprograms")

  const theme = getRegisterTheme(course.gradient)
  const sections = formSchema?.sections || []
  const activeSection = sections[currentStep]
  const colSpans = activeSection ? computeSectionColSpans(activeSection.items) : {}

  const validateSection = (sectionIdx: number): string | null => {
    if (!formSchema) return "Form is still loading."
    if (sectionIdx === 0 && formSchema.collectsEmail) {
      const cleanEmail = emailAddress.trim()
      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return "Please enter a valid email address so you can receive your confirmation and payment instructions."
      }
    }

    const sec = formSchema.sections[sectionIdx]
    if (!sec) return null

    for (const item of sec.items) {
      if (!item.required || !item.entryId) continue
      const val = answers[item.entryId]

      if (
        item.type === "checkbox" &&
        item.title.toLowerCase().includes("privacy") &&
        item.options &&
        item.options.length > 1
      ) {
        const selected = Array.isArray(val) ? val : []
        if (selected.length < item.options.length) {
          return "Please review and check all Data Privacy Consent statements to proceed."
        }
      }

      const empty =
        val === undefined ||
        val === null ||
        (Array.isArray(val)
          ? val.filter(v => String(v).trim()).length === 0
          : String(val).trim() === "")

      if (empty) {
        return `Please complete the required field: "${item.title}"`
      }
    }
    return null
  }

  const handleNextStep = () => {
    const err = validateSection(currentStep)
    if (err) {
      setStepError(err)
      formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      return
    }
    setStepError(null)
    setCurrentStep(prev => Math.min(sections.length - 1, prev + 1))
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const handlePrevStep = () => {
    setStepError(null)
    setCurrentStep(prev => Math.max(0, prev - 1))
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formSchema) return

    for (let i = 0; i < formSchema.sections.length; i++) {
      const err = validateSection(i)
      if (err) {
        setCurrentStep(i)
        setStepError(err)
        formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
    }

    setSubmitting(true)
    setStepError(null)
    try {
      const res = await fetch(
        `/api/certification-programs/${encodeURIComponent(course.slug)}/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            emailAddress: formSchema.collectsEmail ? emailAddress.trim() : undefined,
            answers,
          }),
        }
      )
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setStepError(
          data.error ||
            "Could not submit your registration. Please review your entries and try again."
        )
        formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
      setSubmittedConfirmation(
        data.confirmationMessage || formSchema.confirmationMessage
      )
      formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    } catch {
      setStepError(
        "Network error while submitting your registration. Please check your connection and try again."
      )
    } finally {
      setSubmitting(false)
    }
  }

  const toggleCheckboxOption = (entryId: string, option: string) => {
    setAnswers(prev => {
      const current = Array.isArray(prev[entryId]) ? (prev[entryId] as string[]) : []
      const exists = current.includes(option)
      const next = exists
        ? current.filter(item => item !== option)
        : [...current, option]
      return { ...prev, [entryId]: next }
    })
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <div>
        <Header />

        {/* Sticky Navigation Bar */}
        <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-18 z-30">
          <div className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2">
            <Link
              href={`/services/professional-certification/${course.slug}`}
              className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 transition-colors min-w-0 ${theme.navHover}`}
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span className="truncate">
                Back to{" "}
                {course.acronym === "LLL"
                  ? "Labor Law Lecture"
                  : formatTrademarkText(course.acronym)}
                <span className="hidden sm:inline"> Program Overview</span>
              </span>
            </Link>

            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold text-slate-500 shrink-0">
              <ShieldCheck className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${theme.iconText}`} />
              <span className="hidden xs:inline sm:inline">RA 10173 Protected</span>
            </span>
          </div>
        </div>

        {/* Registration Hero Banner */}
        <section
          className={`relative py-8 sm:py-12 lg:py-16 bg-gradient-to-br ${theme.heroBg} text-white overflow-hidden`}
        >
          <div
            className={`absolute top-6 left-10 w-56 h-56 ${theme.orb1} rounded-full blur-3xl pointer-events-none`}
          />
          <div
            className={`absolute bottom-6 right-10 w-64 h-64 ${theme.orb2} rounded-full blur-3xl pointer-events-none`}
          />

          <div
            className={`relative z-10 ${
              course.badgeImage ? "max-w-5xl" : "max-w-4xl"
            } mx-auto px-4 sm:px-6 lg:px-8`}
          >
            <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-8">
              {course.badgeImage && (
                <div className="relative w-24 h-24 sm:w-36 sm:h-36 rounded-2xl sm:rounded-3xl bg-white/10 backdrop-blur-md border border-white/15 p-3 sm:p-4 shadow-xl flex items-center justify-center shrink-0">
                  <div className="relative w-full h-full">
                    <Image
                      src={course.badgeImage}
                      alt={`${course.fullName} Badge`}
                      fill
                      priority
                      className="object-contain drop-shadow-xl"
                      sizes="(max-width: 640px) 96px, 144px"
                    />
                  </div>
                </div>
              )}

              <div
                className={`space-y-3 ${
                  course.badgeImage ? "text-center md:text-left" : "text-left w-full"
                } flex-1`}
              >
                <div
                  className={`flex flex-wrap items-center ${
                    course.badgeImage
                      ? "justify-center md:justify-start"
                      : "justify-start"
                  } gap-2`}
                >
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${theme.pill}`}
                  >
                    Official Online Registration
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white/80 text-xs font-semibold">
                    {course.formats}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight leading-tight">
                  {formatTrademarkText(course.fullName)}{" "}
                  <span className={theme.accentText}>
                    {formatTrademarkText(course.parenthesizedAcronym)}
                  </span>
                </h1>

                <div
                  className={`flex flex-wrap items-center ${
                    course.badgeImage
                      ? "justify-center md:justify-start"
                      : "justify-start"
                  } gap-x-5 gap-y-2 text-xs sm:text-sm text-white/80 pt-1`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <FileCheck2 className={`w-4 h-4 ${theme.accentText}`} />
                    Learning Investment:{" "}
                    <strong className="text-white">{course.investment}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className={`w-4 h-4 ${theme.accentText}`} />
                    Requirements Email:{" "}
                    <a
                      href={`mailto:${course.submissionEmail}`}
                      className="underline text-white hover:opacity-90 font-semibold"
                    >
                      {course.submissionEmail}
                    </a>
                  </span>
                  {course.brochureUrl && (
                    <a
                      href={course.brochureUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 font-semibold hover:underline ${theme.brochureLink}`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download Info Sheet
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Connected Form Container */}
        <section className="py-6 sm:py-12 scroll-mt-32" ref={formCardRef}>
          <div className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
            {loadingSchema ? (
              <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200/90 p-12 sm:p-16 flex flex-col items-center justify-center gap-3 text-slate-500">
                <Loader2 className={`w-8 h-8 animate-spin ${theme.iconText}`} />
                <p className="text-sm font-semibold text-slate-700">
                  Preparing official{" "}
                  {course.acronym === "LLL"
                    ? "Labor Law Lecture"
                    : formatTrademarkText(course.acronym)}{" "}
                  registration form…
                </p>
              </div>
            ) : schemaError || !formSchema ? (
              <div className="bg-white rounded-3xl shadow-lg border border-slate-200 p-10 text-center space-y-4">
                <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
                <h2 className="text-xl font-bold text-slate-900">
                  Continue to Official Registration Form
                </h2>
                <p className="text-sm text-slate-600 max-w-lg mx-auto">
                  {schemaError ||
                    `Click below to complete your ${course.fullName} registration via Google Forms.`}
                </p>
                <a href={externalFormUrl} target="_blank" rel="noopener noreferrer">
                  <Button
                    className={`bg-gradient-to-r ${course.gradient} text-white font-bold px-7 py-5 rounded-xl`}
                  >
                    Open Registration Form
                    <ExternalLink className="ml-2 w-4 h-4" />
                  </Button>
                </a>
              </div>
            ) : submittedConfirmation ? (
              /* ── Success Confirmation Screen ── */
              <div className="bg-white rounded-3xl shadow-xl border border-slate-200/90 p-8 sm:p-12 space-y-6">
                <div className="flex flex-col items-center text-center space-y-3">
                  <div
                    className={`w-16 h-16 rounded-2xl flex items-center justify-center ${theme.successIconBox}`}
                  >
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${theme.successBadge}`}
                  >
                    Registration Recorded
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Application Successfully Submitted!
                  </h2>
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 sm:p-6 text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                  {formatTrademarkText(normalizeDisplayHeading(submittedConfirmation))}
                </div>

                <div
                  className={`rounded-2xl p-4 sm:p-5 border text-sm space-y-1.5 break-words [overflow-wrap:anywhere] ${theme.nextStepsBox}`}
                >
                  <p className="font-bold">
                    Next Step — Documentary Requirements &amp; Payment Proof
                  </p>
                  <p className="text-xs sm:text-sm opacity-90">
                    Once you receive your confirmation email at{" "}
                    <strong>{emailAddress}</strong>, send your qualifying documents and proof of payment (
                    <strong>{course.investment}</strong>) to{" "}
                    <a
                      href={`mailto:${course.submissionEmail}`}
                      className="underline font-bold"
                    >
                      {course.submissionEmail}
                    </a>
                    .
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 pt-2">
                  <Link
                    href={`/services/professional-certification/${course.slug}`}
                    className="w-full sm:w-auto"
                  >
                    <Button
                      className={`w-full sm:w-auto bg-gradient-to-r ${course.gradient} text-white font-bold px-6 min-h-12 rounded-xl`}
                    >
                      Back to{" "}
                      {course.acronym === "LLL"
                        ? "Labor Law Lecture"
                        : formatTrademarkText(course.acronym)}{" "}
                      Overview
                    </Button>
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSubmittedConfirmation(null)
                      setAnswers({})
                      setEmailAddress("")
                      setCurrentStep(0)
                    }}
                    className="w-full sm:w-auto rounded-xl px-6 min-h-12 font-semibold"
                  >
                    Submit Another Registration
                  </Button>
                </div>
              </div>
            ) : (
              /* ── Active Multi-Step Form ── */
              <form
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl sm:rounded-3xl shadow-xl border border-slate-200/90 overflow-hidden"
              >
                {/* Step Indicator Header */}
                {sections.length > 1 && (
                  <div className="bg-slate-50/90 border-b border-slate-200/80 px-4 sm:px-8 py-3.5 sm:py-4 space-y-3">
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                      {sections.map((sec, idx) => {
                        const isDone = idx < currentStep
                        const isCurrent = idx === currentStep
                        const stepLabel =
                          idx === 0
                            ? "Email & Data Privacy"
                            : "Applicant & Schedule"
                        const stepLabelDesktop =
                          idx === 0
                            ? "Email & Data Privacy Consent"
                            : "Applicant & Schedule Details"
                        return (
                          <div
                            key={sec.index}
                            className="flex items-center gap-2 sm:gap-2.5 min-w-0"
                          >
                            <div
                              className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 transition-colors ${
                                isCurrent
                                  ? theme.stepCurrent
                                  : isDone
                                    ? theme.stepDone
                                    : "bg-slate-200 text-slate-500"
                              }`}
                            >
                              {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Step {idx + 1} of {sections.length}
                              </p>
                              <p
                                className={`text-xs sm:text-sm font-bold leading-snug ${
                                  isCurrent ? "text-slate-900" : "text-slate-500"
                                }`}
                              >
                                <span className="sm:hidden">{stepLabel}</span>
                                <span className="hidden sm:inline">{stepLabelDesktop}</span>
                              </p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${course.gradient} transition-all duration-300`}
                        style={{
                          width: `${((currentStep + 1) / sections.length) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                )}

                <div className="p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-7">
                  {/* Section Heading & Formatted Program Overview */}
                  {activeSection && (
                    <div className="border-b border-slate-200/80 pb-5 sm:pb-6 space-y-3.5 sm:space-y-4">
                      <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                        {formatTrademarkText(normalizeDisplayHeading(activeSection.title))}
                      </h2>
                      {activeSection.descriptionHtml ? (
                        <div
                          className={`space-y-3 text-[13.5px] sm:text-[15px] text-slate-700 leading-relaxed break-words [overflow-wrap:anywhere] [&_p]:leading-relaxed [&_strong]:font-bold [&_strong]:text-slate-900 [&_b]:font-bold [&_b]:text-slate-900 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1.5 [&_a]:font-semibold [&_a]:underline ${
                            course.gradient.includes("orange")
                              ? "[&_a]:text-orange-700"
                              : course.gradient.includes("blue")
                                ? "[&_a]:text-blue-700"
                                : course.gradient.includes("violet")
                                  ? "[&_a]:text-violet-700"
                                  : "[&_a]:text-emerald-700"
                          }`}
                          dangerouslySetInnerHTML={{
                            __html: activeSection.descriptionHtml,
                          }}
                        />
                      ) : activeSection.description ? (
                        <div className="text-[13.5px] sm:text-[15px] text-slate-700 leading-relaxed whitespace-pre-line break-words [overflow-wrap:anywhere]">
                          {activeSection.description}
                        </div>
                      ) : null}
                      <p className="text-xs font-medium text-slate-500 pt-1">
                        Fields marked with <span className="text-rose-600 font-bold">*</span> are required.
                      </p>
                    </div>
                  )}

                  {/* Validation Error Alert */}
                  {stepError && (
                    <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-rose-800 text-sm">
                      <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <span className="font-medium">{stepError}</span>
                    </div>
                  )}

                  {/* Step 0 Email Address Input */}
                  {currentStep === 0 && formSchema.collectsEmail && (
                    <div className="space-y-2">
                      <label
                        htmlFor="applicant-email"
                        className="block text-sm font-bold text-slate-800"
                      >
                        Email Address <span className="text-rose-600">*</span>
                      </label>
                      <Input
                        id="applicant-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        required
                        placeholder="name@example.com"
                        value={emailAddress}
                        onChange={e => setEmailAddress(e.target.value)}
                        className="h-12 sm:h-11 rounded-xl text-base sm:text-sm"
                      />
                      <p className="text-xs text-slate-500">
                        Your official registration confirmation and payment instructions will be sent to this email address.
                      </p>
                    </div>
                  )}

                  {/* Dynamic Section Fields */}
                  {activeSection && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                      {activeSection.items.map(item => {
                        const colClass = colSpans[item.id] || "sm:col-span-2"

                        if (item.type === "info") {
                          return (
                            <div
                              key={item.id}
                              className="sm:col-span-2 rounded-2xl bg-slate-50 border border-slate-200/80 p-4 sm:p-6 space-y-2.5 break-words [overflow-wrap:anywhere]"
                            >
                              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm sm:text-base">
                                <ShieldCheck className={`w-5 h-5 shrink-0 ${theme.iconText}`} />
                                <h3>{item.title}</h3>
                              </div>
                              {item.descriptionHtml ? (
                                <div
                                  className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed [&_p]:leading-relaxed [&_strong]:font-bold [&_strong]:text-slate-900 [&_a]:underline [&_a]:font-semibold"
                                  dangerouslySetInnerHTML={{
                                    __html: item.descriptionHtml,
                                  }}
                                />
                              ) : item.description ? (
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                                  {item.description}
                                </p>
                              ) : null}
                            </div>
                          )
                        }

                        if (!item.entryId) return null
                        const entryId = item.entryId
                        const currentVal = answers[entryId]

                        if (item.type === "short_text") {
                          const isAddress = item.title
                            .toLowerCase()
                            .includes("complete address")
                          const mobileProps = inferMobileInputProps(item.title)
                          return (
                            <div key={item.id} className={colClass + " space-y-1.5 min-w-0"}>
                              <label className="block text-sm font-bold text-slate-800 leading-snug">
                                {item.title}{" "}
                                {item.required && <span className="text-rose-600">*</span>}
                              </label>
                              {item.description && (
                                <p className="text-xs text-slate-500">{item.description}</p>
                              )}
                              {isAddress ? (
                                <Textarea
                                  rows={3}
                                  autoComplete="street-address"
                                  value={typeof currentVal === "string" ? currentVal : ""}
                                  onChange={e =>
                                    setAnswers(prev => ({
                                      ...prev,
                                      [entryId]: e.target.value,
                                    }))
                                  }
                                  placeholder="House/Unit No., Street, Subdivision, Barangay, City/Municipality, Province"
                                  className="rounded-xl text-base sm:text-sm"
                                />
                              ) : (
                                <Input
                                  {...mobileProps}
                                  value={typeof currentVal === "string" ? currentVal : ""}
                                  onChange={e =>
                                    setAnswers(prev => ({
                                      ...prev,
                                      [entryId]: e.target.value,
                                    }))
                                  }
                                  className="h-12 sm:h-11 rounded-xl text-base sm:text-sm"
                                />
                              )}
                            </div>
                          )
                        }

                        if (item.type === "paragraph") {
                          return (
                            <div key={item.id} className="sm:col-span-2 space-y-1.5 min-w-0">
                              <label className="block text-sm font-bold text-slate-800 leading-snug">
                                {item.title}{" "}
                                {item.required && <span className="text-rose-600">*</span>}
                              </label>
                              {item.description && (
                                <p className="text-xs text-slate-500">{item.description}</p>
                              )}
                              <Textarea
                                rows={3}
                                value={typeof currentVal === "string" ? currentVal : ""}
                                onChange={e =>
                                  setAnswers(prev => ({
                                    ...prev,
                                    [entryId]: e.target.value,
                                  }))
                                }
                                className="rounded-xl text-base sm:text-sm"
                              />
                            </div>
                          )
                        }

                        if (item.type === "dropdown") {
                          const opts = item.options || []
                          const strVal = typeof currentVal === "string" ? currentVal : ""
                          return (
                            <div key={item.id} className={colClass + " space-y-1.5 min-w-0"}>
                              <label className="block text-sm font-bold text-slate-800 leading-snug">
                                {item.title}{" "}
                                {item.required && <span className="text-rose-600">*</span>}
                              </label>
                              {opts.length > 15 ? (
                                <SearchableSelect
                                  value={strVal}
                                  options={opts}
                                  placeholder="Search and select your school, college, or university..."
                                  theme={theme}
                                  onChange={val =>
                                    setAnswers(prev => ({ ...prev, [entryId]: val }))
                                  }
                                />
                              ) : (
                                <select
                                  value={strVal}
                                  onChange={e =>
                                    setAnswers(prev => ({
                                      ...prev,
                                      [entryId]: e.target.value,
                                    }))
                                  }
                                  className="w-full h-12 sm:h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-base sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-400/20"
                                >
                                  <option value="">Select {item.title.toLowerCase()}...</option>
                                  {opts.map(opt => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              )}
                            </div>
                          )
                        }

                        if (item.type === "checkbox") {
                          const opts = item.options || []
                          const selectedList = Array.isArray(currentVal) ? currentVal : []
                          return (
                            <div key={item.id} className="sm:col-span-2 space-y-3 min-w-0">
                              <label className="block text-sm font-bold text-slate-800 leading-snug">
                                {item.title}{" "}
                                {item.required && <span className="text-rose-600">*</span>}
                              </label>
                              <div className="space-y-2.5">
                                {opts.map(opt => {
                                  const checked = selectedList.includes(opt)
                                  return (
                                    <label
                                      key={opt}
                                      className={`flex items-start gap-3 sm:gap-3.5 p-3.5 sm:p-4 rounded-2xl border cursor-pointer transition-all break-words [overflow-wrap:anywhere] ${
                                        checked
                                          ? theme.selectedCard
                                          : "border-slate-200 bg-white hover:border-slate-300 active:bg-slate-50"
                                      }`}
                                    >
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleCheckboxOption(entryId, opt)}
                                        className={`mt-0.5 sm:mt-1 h-5 w-5 sm:h-4 sm:w-4 rounded border-slate-300 ${theme.inputAccent} shrink-0`}
                                      />
                                      <span className="text-[13px] sm:text-sm text-slate-700 leading-relaxed">
                                        {opt}
                                      </span>
                                    </label>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        }

                        if (item.type === "radio") {
                          const opts = item.options || []
                          const strVal = typeof currentVal === "string" ? currentVal : ""
                          return (
                            <div key={item.id} className="sm:col-span-2 space-y-3 min-w-0">
                              <label className="block text-sm font-bold text-slate-800 leading-relaxed">
                                {item.title}{" "}
                                {item.required && <span className="text-rose-600">*</span>}
                              </label>
                              <div className="space-y-2.5">
                                {opts.map(opt => {
                                  const selected = strVal === opt
                                  return (
                                    <label
                                      key={opt}
                                      className={`flex items-start gap-3 sm:gap-3.5 p-3.5 sm:p-4 rounded-2xl border cursor-pointer transition-all break-words [overflow-wrap:anywhere] ${
                                        selected
                                          ? theme.selectedCard
                                          : "border-slate-200 bg-white hover:border-slate-300 active:bg-slate-50"
                                      }`}
                                    >
                                      <input
                                        type="radio"
                                        name={`entry-${entryId}`}
                                        checked={selected}
                                        onChange={() =>
                                          setAnswers(prev => ({
                                            ...prev,
                                            [entryId]: opt,
                                          }))
                                        }
                                        className={`mt-0.5 sm:mt-1 h-5 w-5 sm:h-4 sm:w-4 ${theme.inputAccent} shrink-0`}
                                      />
                                      <span className="text-[13px] sm:text-sm text-slate-700 leading-relaxed font-medium">
                                        {opt}
                                      </span>
                                    </label>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        }

                        return null
                      })}
                    </div>
                  )}

                  {/* Footer Actions (Stacked thumb-friendly full-width buttons on mobile) */}
                  <div className="pt-6 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                    {currentStep > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handlePrevStep}
                        disabled={submitting}
                        className="w-full sm:w-auto rounded-xl px-5 min-h-12 font-semibold"
                      >
                        <ArrowLeft className="mr-2 w-4 h-4" />
                        Previous Step
                      </Button>
                    ) : (
                      <div className="hidden sm:block" />
                    )}

                    {currentStep < sections.length - 1 ? (
                      <Button
                        type="button"
                        onClick={handleNextStep}
                        className={`w-full sm:w-auto bg-gradient-to-r ${course.gradient} hover:opacity-95 text-white font-bold px-6 sm:px-8 min-h-12 rounded-xl shadow-md text-sm sm:text-base`}
                      >
                        Continue to Registration Details
                        <ArrowRight className="ml-2 w-4 h-4 shrink-0" />
                      </Button>
                    ) : (
                      <Button
                        type="submit"
                        disabled={submitting}
                        className={`w-full sm:w-auto bg-gradient-to-r ${course.gradient} hover:opacity-95 text-white font-bold px-6 sm:px-8 min-h-12 rounded-xl shadow-lg text-sm sm:text-base`}
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="mr-2 w-4 h-4 animate-spin shrink-0" />
                            Submitting Registration…
                          </>
                        ) : (
                          <>
                            Submit Official Registration
                            <CheckCircle2 className="ml-2 w-4 h-4 shrink-0" />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
            )}

            {/* Direct Assistance Footer Box */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-slate-600 space-y-1">
                <p className="font-bold text-slate-900">
                  Need Assistance with Your Registration?
                </p>
                <p>
                  Email{" "}
                  <a
                    href={`mailto:${course.submissionEmail}`}
                    className="font-semibold text-slate-900 underline"
                  >
                    {course.submissionEmail}
                  </a>{" "}
                  or call{" "}
                  <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                    <Phone className="w-3.5 h-3.5 inline" />
                    (02) 8260-9931 | +63 956 221-2400
                  </span>
                  .
                </p>
              </div>
              <a
                href={externalFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
              >
                Alternate Google Form link
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>
      </div>

      <Footer />
    </div>
  )
}
