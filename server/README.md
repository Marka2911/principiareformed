# Backend de Principia

Servidor Express que desa les dades en fitxers JSON (sense base de dades) i serveix també el frontend compilat.

## Scripts (des de l'arrel del projecte)
- `npm run dev`: API (port 4000) + React (port 3000) alhora. El React redirigeix `/api` a l'API (camp `proxy` de package.json).
- `npm run server`: només l'API.
- `npm run create-admin`: crea el primer administrador (o promou un compte existent). Demana nom, correu i contrasenya. També admet `-- --nom "Pau" --email pau@exemple.cat --password "contrasenya-segura"`.
- `npm run test:server`: proves del backend.
- `npm run serve`: compila el frontend i arrenca un únic servidor (API + web) al port `PORT` (4000 per defecte).

## Dades
Per defecte a `server/data/` (ignorat per git). Es pot canviar amb `PRINCIPIA_DATA_DIR`. Conté `users.json`, `meetings.json`, `documents.json`, `secret.key` (signatura de les sessions) i `pdfs/`. **Fes còpies de seguretat d'aquesta carpeta** i conserva-la entre desplegaments.

## Producció
- Executa una única instància del servidor per carpeta de dades (les escriptures s'ordenen dins del procés).
- Darrere d'un proxy HTTPS (nginx, Render, Railway…) defineix `TRUST_PROXY=1` i `NODE_ENV=production` perquè la galeta de sessió sigui `Secure`.
- `PRINCIPIA_BUILD_DIR` permet servir el frontend des d'una carpeta diferent de `build/`.

## Funcionament
- Els comptes nous tenen el rol `pendent` fins que un administrador els aprova a «Usuaris».
- Cada escriptura passa per una cua per fitxer i substitueix el fitxer de manera atòmica; les operacions protegides s'executen d'una en una. Cada entitat té una `version` i un desat amb una versió antiga retorna 409 sense sobreescriure res.
- Finalitzar una acta desa el document, publica el PDF i marca la sessió com a finalitzada. L'acta continua editable per gestors i administradors; tornar a finalitzar regenera el PDF.
- El contracte de l'API és a [API.md](API.md).
