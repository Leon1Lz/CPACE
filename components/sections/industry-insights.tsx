"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import {
  Calendar,
  MessageCircle,
  ArrowRight,
  Users,
  TrendingUp,
  Zap,
  Globe,
} from "lucide-react"
import { articlesData, type Article } from "@/data/articles"
import { useEffect, useState } from "react"
import { ArticleImage } from "@/components/ui/article-image"
import { articleCategories } from "@/data/article-categories"

const iconMap: Record<string, React.ReactNode> = {
  users: <Users className="w-3.5 h-3.5" />,
  "trending-up": <TrendingUp className="w-3.5 h-3.5" />,
  zap: <Zap className="w-3.5 h-3.5" />,
  globe: <Globe className="w-3.5 h-3.5" />,
}

export function IndustryInsights() {
  const [articles, setArticles] = useState<Article[]>(articlesData)
  const [selectedCategory, setSelectedCategory] = useState("All")
  const categories = ["All", ...articleCategories.map(category => category.value)]

  useEffect(() => {
    fetch("/api/articles")
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (Array.isArray(data)) setArticles(data) })
      .catch(() => {})
  }, [])

  const filteredArticles = selectedCategory === "All" 
    ? articles
    : articles.filter(a => a.category === selectedCategory)

  return (
    <section id="all-articles" className="py-20 bg-slate-50 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge className="mb-4 bg-emerald-100 text-emerald-700 border-emerald-200">
            Industry Insights
          </Badge>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Latest from the Industry
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Stay informed with the latest trends, insights, and updates shaping the professional landscape and business environment.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              aria-pressed={selectedCategory === category}
              className={selectedCategory === category ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-gray-200 text-gray-700 hover:bg-emerald-50"}
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {filteredArticles.map((insight) => (
            <article
              key={insight.id}
              className="group bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 flex flex-col"
            >
              {/* Edge-to-Edge Maximized Image */}
              <Link
                href={`/insights/${insight.slug}`}
                className="relative h-52 w-full overflow-hidden block shrink-0"
              >
                <ArticleImage
                  src={insight.image}
                  alt={insight.title}
                  className="group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                <div className="absolute top-3 left-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-full border backdrop-blur-sm ${
                      insight.categoryColor ||
                      "bg-emerald-100 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {iconMap[insight.iconName]}
                    {insight.category}
                  </span>
                </div>
              </Link>

              {/* Card Body */}
              <div className="p-6 flex flex-col flex-1 space-y-3.5">
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {insight.date ||
                        new Date(insight.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{insight.comments ?? 0} Comments</span>
                  </div>
                </div>

                <Link href={`/insights/${insight.slug}`}>
                  <h3 className="font-bold text-lg text-gray-900 leading-snug group-hover:text-emerald-600 transition-colors duration-200 line-clamp-2 cursor-pointer">
                    {insight.title}
                  </h3>
                </Link>

                <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
                  {insight.excerpt}
                </p>

                <div className="mt-auto pt-3 space-y-3.5">
                  <div className="h-px bg-gray-100 group-hover:bg-emerald-100 transition-colors duration-300" />
                  <Link href={`/insights/${insight.slug}`}>
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 group/btn cursor-pointer">
                      Read More
                      <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-200" />
                    </span>
                  </Link>
                </div>
              </div>

              <div className="h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
