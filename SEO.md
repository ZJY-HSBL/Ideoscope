# Discoverability v0.41.0

The current installed deployment script accepts exactly six assets. This release intentionally preserves that contract.

Public navigation: `/?lang=en&view=figures&id=locke`, `/?lang=zh-CN&view=library&id=liberalism`, `/?lang=en&view=states&id=attlee`. Query values are allowlisted. Private pages and scores are never serialized; invalid IDs fall back to the catalog. Public URLs do not share answers or reports. Explicit page and dossier navigation adds browser history entries; language changes, question progress and filter-driven selection replace entries. Browser Back/Forward restores public dossiers and language. Private view markers contain only a page identifier, not answers or scores. Atlas sub-tabs and filters are not separate history destinations.

Static root metadata is bilingual; dynamic document titles and descriptions follow the public dossier. Canonical remains the root because query routes share one HTML response. Social crawlers that do not execute JavaScript will see the generic site preview. There is no claim that any search engine has indexed the site. Dedicated server-rendered language pages, sitemap.xml, robots.txt, crawler-specific cards and search-console submission require deployment migration or operator verification. Do not publish a larger archive until the installed validator has been updated.
