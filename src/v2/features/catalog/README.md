# Catalog feature

The catalog reads the preserved 215-item source catalog from `src/data/products.js`. Filtering, category selection, grid/list presentation, quantity changes, and a local draft basket are implemented in `CatalogScreen.js`.

The basket is intentionally local-only at this stage. It is not a server submission and must not be used for live customer orders until authentication, persistence, and seller-side order processing are implemented.
