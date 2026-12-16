export function pageHead(title: string, description: string) {
  // All hash routes share the public description and canonical URL in index.html.
  const full =
    title === "Start" ? "Biolca – biologia rozszerzona do matury 2027" : `${title} – Biolca`;
  return {
    meta: [
      { title: full },
      { name: "application-name", content: "Biolca" },
      { name: "subject", content: description },
    ],
  };
}
