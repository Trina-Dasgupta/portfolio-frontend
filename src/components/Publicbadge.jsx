
export default function Publicbadge({ isPrivate = false }) {
  return (
    <span className="px-1.5 py-0.5 rounded-xl border border-zinc-300 dark:border-zinc-600 text-xs dark:text-zinc-400 whitespace-nowrap">{isPrivate ? "Work project" : "Public"}</span>
  )
}
