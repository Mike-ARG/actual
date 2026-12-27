type Catalog = Record<string, string>;

const catalogs = import.meta.glob<Catalog>(
  ['/locale/*.json', '!/locale/*_old.json'],
  { import: 'default' },
);

// The official catalogs are downloaded separately. Fill in this fork's
// strings only for installed languages, giving Weblate translations priority.
const installments = import.meta.glob<Catalog>(
  './locales/installments/*.json',
  { import: 'default' },
);

export const languages = Object.fromEntries(
  Object.entries(catalogs).map(([path, loadCatalog]) => {
    const loadInstallments =
      installments[path.replace('/locale/', './locales/installments/')];
    if (!loadInstallments) {
      return [path, loadCatalog] as const;
    }
    return [
      path,
      async () => {
        const [catalog, extra] = await Promise.all([
          loadCatalog(),
          loadInstallments(),
        ]);
        return { ...extra, ...catalog };
      },
    ] as const;
  }),
);
