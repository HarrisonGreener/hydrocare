// Page trail for search engines. It isn't shown on the page.
export const trail = (site, ...steps) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ...steps].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: new URL(u, site).href })) });
