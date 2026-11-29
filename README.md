# Labeled by Vedoy (Vedoy Labely)

Shopify product labels with a simple Free / $2 USD monthly offering. Repository includes a rule engine, a theme app extension and an embedded Shopify Admin app.

## Features

- Free: unlimited manual product labels, customer-favorite / top-rated badges using the standard Shopify reviews metafields (Judge.me and other compatible apps). **No reviews app is required for manual labels.**
- Plus ($2/month): low-stock, new-arrival and sale badges, with independent switches. Planned sales-based bestsellers and trending need order-data tracking and are **not** represented as live features yet.
- Public verification application form for *Recommended by Vedoy*. Submitting a form never confers a recommendation. Only an independently authenticated Vedoy reviewer can approve, and approved claims have public verification codes. No approval can be purchased.
- Theme App Extension: merchants manually add the app block in the theme editor; no persistent theme modification or ScriptTag.

## Development

Install Node.js 22.18+ and Shopify CLI, create a Shopify app in the Partner/Dev Dashboard, copy \`shopify.app.toml.example\` to \`shopify.app.toml\`, and configure \`.env\` using \`.env.example\`. Provision a PostgreSQL database (Neon is supported). Run:

\`\`\`sh
npm install
npx prisma migrate deploy
npm run dev
npm test
npm run build
\`\`\`

For local schema changes use \`npx prisma migrate dev\` in a development database. Deploy extension/config with \`shopify app deploy\` after testing. For a public Shopify app configure the Free and $2/month plans using **Shopify App Pricing** in the Partner Dashboard; no merchant is charged just by installing this repository. The backend must also verify entitlements before allowing Plus mutations.

## Important

The app is **not** ready to submit until end-to-end installation, uninstall, billing entitlements, permissions, Shopify App Store listing, privacy policy, support URL, accessibility, and real store tests pass. Never mark a product \"Recommended by Vedoy\" without documented independent approval. Avoid false scarcity or unsubstantiated environmental claims.

## Environment

See \`.env.example\` for required server-side secrets. Do not commit any credentials.
