export function pageHead(title: string, description: string) {
  // All hash routes share the public description and canonical URL in index.html.
  const full =
    title === "Start" ? "BioMatura – biologia rozszerzona do matury 2027" : `${title} – BioMatura`;
  return {
    meta: [
      { title: full },
      { name: "application-name", content: "BioMatura" },
      { name: "subject", content: description },
    ],
  };
}
