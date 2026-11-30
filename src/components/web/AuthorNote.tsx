import { Helmet } from "react-helmet-async";

const SITE = "https://pyroskill.info";

export interface Crumb {
  name: string;
  path: string;
}

/** Article/Breadcrumb structured data for public content pages. */
const AuthorNote = ({ crumbs, headline, description }: { crumbs: Crumb[]; headline: string; description?: string }) => {
  const last = crumbs[crumbs.length - 1];
  const author = {
    "@type": "Person",
    name: "Cosmin Florescu",
    jobTitle: "Profesor de informatică, autor de manuale pentru clasa a IX-a",
    url: `${SITE}/about`,
  };
  return (
    <>
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE}${c.path}` })),
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LearningResource",
            headline,
            name: headline,
            description,
            inLanguage: "ro",
            url: `${SITE}${last.path}`,
            author,
            publisher: { "@type": "Organization", name: "PyRo", url: SITE },
            isAccessibleForFree: true,
          })}
        </script>
      </Helmet>
    </>
  );
};

export default AuthorNote;
