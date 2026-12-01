import { createProdApp } from './createProdApp';

const PORT = Number(process.env.PORT) || 3000;
const app = createProdApp();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Super Admin Console (SSR Production) listening on http://0.0.0.0:${PORT}`);
});
