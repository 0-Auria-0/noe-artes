# Nó e Artes

Vitrine pública e sistema de gestão do ateliê de crochê Nó e Artes.

- `public/index.html`: vitrine das clientes
- `public/atelie.html`: gestão, gerada por `python src/build.py` a partir de `src/base.html` e `src/extra.js`
- `firestore.rules`: quem pode ler e gravar cada dado
- Publicar: `firebase deploy`
- Conferir a proporção das telas: `python revisao/revisar.py`
- Ver sem login, com dados inventados: `/atelie?exemplo`

## Tendências da semana

O agente grava em `novidades/tendencias.json` e `novidades/img/`. O ateliê lê esse arquivo quando a dona abre, acrescenta o que é novo e faz a limpeza do banco.
