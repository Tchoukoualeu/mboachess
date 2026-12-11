import { useRouter } from "@tanstack/react-router"
import { useState } from "react"
import { analyticsEvent, track } from "@/lib/analytics"
import { translateApiError, useDictionary } from "@/lib/i18n"

export function AddContentCreatorForm() {
  const dict = useDictionary()
  const copy = dict.creators
  const router = useRouter()
  const [isExpanded, setIsExpanded] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    website: "",
    youtube: "",
    twitter: "",
    instagram: "",
    facebook: "",
    twitch: "",
    contentType: "",
    description: "",
  })
  const [message, setMessage] = useState<{
    type: "ok" | "err"
    text: string
  } | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)

    if (!formData.name.trim()) {
      setMessage({ type: "err", text: copy.nameRequired })
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/submit-creator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = (await res.json().catch(() => ({}))) as {
        error?: string
        ok?: boolean
      }
      if (!res.ok) {
        track(analyticsEvent.creatorSubmitted, { result: "error" })
        setMessage({
          type: "err",
          text: translateApiError(data.error, dict, dict.common.requestFailed),
        })
        return
      }
      track(analyticsEvent.creatorSubmitted, { result: "added" })
      setMessage({
        type: "ok",
        text: copy.added,
      })
      setFormData({
        name: "",
        email: "",
        phone: "",
        website: "",
        youtube: "",
        twitter: "",
        instagram: "",
        facebook: "",
        twitch: "",
        contentType: "",
        description: "",
      })
      await router.invalidate()
    } catch {
      track(analyticsEvent.creatorSubmitted, { result: "error" })
      setMessage({ type: "err", text: dict.common.networkError })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mb-6 rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between p-4 text-left transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50 sm:p-6"
      >
        <div>
          <h2 className="text-lg font-semibold">{copy.addTitle}</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {copy.addLede}
          </p>
        </div>
        <svg
          className={`h-5 w-5 shrink-0 text-zinc-600 transition-transform dark:text-zinc-400 ${
            isExpanded ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isExpanded && (
        <form
          onSubmit={onSubmit}
          className="space-y-4 border-t border-zinc-200 p-4 dark:border-zinc-800 sm:p-6"
        >
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {copy.name}
            </label>
            <input
              id="name"
              name="name"
              type="text"
              placeholder={copy.namePlaceholder}
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              disabled={loading}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
            />
          </div>

          <div>
            <label
              htmlFor="contentType"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {copy.contentType}
            </label>
            <input
              id="contentType"
              name="contentType"
              type="text"
              placeholder={copy.contentTypePlaceholder}
              value={formData.contentType}
              onChange={(e) =>
                setFormData({ ...formData, contentType: e.target.value })
              }
              disabled={loading}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {copy.description}
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder={copy.descriptionPlaceholder}
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              disabled={loading}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                {copy.email}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder={copy.emailPlaceholder}
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                disabled={loading}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
              >
                {copy.phone}
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder={copy.phonePlaceholder}
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                disabled={loading}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="website"
              className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              {copy.website}
            </label>
            <input
              id="website"
              name="website"
              type="url"
              placeholder="https://..."
              value={formData.website}
              onChange={(e) =>
                setFormData({ ...formData, website: e.target.value })
              }
              disabled={loading}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
            />
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {copy.socials}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="youtube"
                  className="mb-1 block text-sm text-zinc-600 dark:text-zinc-400"
                >
                  YouTube
                </label>
                <input
                  id="youtube"
                  name="youtube"
                  type="url"
                  placeholder="https://youtube.com/@username"
                  value={formData.youtube}
                  onChange={(e) =>
                    setFormData({ ...formData, youtube: e.target.value })
                  }
                  disabled={loading}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
                />
              </div>

              <div>
                <label
                  htmlFor="twitch"
                  className="mb-1 block text-sm text-zinc-600 dark:text-zinc-400"
                >
                  Twitch
                </label>
                <input
                  id="twitch"
                  name="twitch"
                  type="url"
                  placeholder="https://twitch.tv/username"
                  value={formData.twitch}
                  onChange={(e) =>
                    setFormData({ ...formData, twitch: e.target.value })
                  }
                  disabled={loading}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
                />
              </div>

              <div>
                <label
                  htmlFor="twitter"
                  className="mb-1 block text-sm text-zinc-600 dark:text-zinc-400"
                >
                  Twitter/X
                </label>
                <input
                  id="twitter"
                  name="twitter"
                  type="url"
                  placeholder="https://twitter.com/username"
                  value={formData.twitter}
                  onChange={(e) =>
                    setFormData({ ...formData, twitter: e.target.value })
                  }
                  disabled={loading}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
                />
              </div>

              <div>
                <label
                  htmlFor="instagram"
                  className="mb-1 block text-sm text-zinc-600 dark:text-zinc-400"
                >
                  Instagram
                </label>
                <input
                  id="instagram"
                  name="instagram"
                  type="url"
                  placeholder="https://instagram.com/username"
                  value={formData.instagram}
                  onChange={(e) =>
                    setFormData({ ...formData, instagram: e.target.value })
                  }
                  disabled={loading}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
                />
              </div>

              <div>
                <label
                  htmlFor="facebook"
                  className="mb-1 block text-sm text-zinc-600 dark:text-zinc-400"
                >
                  Facebook
                </label>
                <input
                  id="facebook"
                  name="facebook"
                  type="url"
                  placeholder="https://facebook.com/username"
                  value={formData.facebook}
                  onChange={(e) =>
                    setFormData({ ...formData, facebook: e.target.value })
                  }
                  disabled={loading}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 shadow-sm placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 sm:w-auto"
          >
            {loading ? dict.common.adding : copy.submit}
          </button>

          {message ? (
            <p
              role="status"
              className={`mt-3 text-sm ${
                message.type === "ok"
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {message.text}
            </p>
          ) : null}
        </form>
      )}
    </div>
  )
}
