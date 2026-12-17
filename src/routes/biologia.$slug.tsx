import { TopicNav } from "@/components/TopicNav";
import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { TopicSheet } from "@/components/TopicSheet";
import { topicInfo, topicIndex } from "@/lib/topics";
import { togglePlan, useAppData } from "@/lib/store";
export const Route = createFileRoute("/biologia/$slug")({
  loader: ({ params }) => {
    const topic = topicIndex.get(params.slug);
    if (!topic) throw notFound();
    return topic.num;
  },
  head: ({ params }) => {
    const t = topicIndex.get(params.slug);
    if (!t) return { meta: [{ name: "robots", content: "noindex" }] };
    const { title, description, url, image, breadcrumbs } = topicInfo(t);
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "index,follow" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(breadcrumbs) }],
    };
  },
  component: TopicPage,
});
function TopicPage() {
  const { data } = useAppData();
  const t = topicIndex.get(Route.useParams().slug)!;
  const id = t.items[0]!.id;
  const navigate = useNavigate();
  return (
    <>
      {" "}
      <TopicNav topic={t} />{" "}
      <div
        className="mt-3"
        onClick={(e) => {
          if (
            e.defaultPrevented ||
            e.button !== 0 ||
            e.ctrlKey ||
            e.metaKey ||
            e.shiftKey ||
            e.altKey
          )
            return;
          const a = (e.target as Element).closest("a");
          if (!a || a.target || a.origin !== location.origin) return;
          e.preventDefault();
          void navigate({ href: a.pathname + a.search });
        }}
      >
        <TopicSheet topic={t} interactive>
          <label className="flex gap-3 items-center p-3.5 rounded-2xl border bg-card has-checked:bg-complete/10 has-checked:border-complete/50 has-checked:text-complete font-semibold text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={!!data.planDone?.[id]}
              onChange={() => togglePlan(id)}
              className="accent-complete size-5"
            />
            Temat przerobiony
          </label>
        </TopicSheet>
      </div>
    </>
  );
}
