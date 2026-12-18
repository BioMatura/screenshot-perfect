import { TopicNav } from "@/components/TopicNav";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { TopicSheet } from "@/components/TopicSheet";
import { topicInfo, topicIndex } from "@/lib/topics";
import { StudyMedia } from "@/components/StudyMedia";
import { filmsForTopics } from "@/lib/videos";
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
  const t = topicIndex.get(Route.useParams().slug)!;
  return (
    <>
      <TopicNav topic={t} />
      <div className="mt-3">
        <TopicSheet topic={t} interactive>
          <StudyMedia key={t.num} number={t.num} films={filmsForTopics(t.ids)} />
        </TopicSheet>
      </div>
    </>
  );
}
