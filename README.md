# Nó e Artes

Vitrine pública e sistema de gestão do ateliê de crochê Nó e Artes.

- `public/index.html`: vitrine das clientes
- `src/`: gestão, com a página, o estilo (`src/css`) e o código separado por assunto (`src/js`)
- `python src/build.py`: junta `src/` em `public/`
- `firestore.rules`: quem pode ler e gravar cada dado
- Publicar: `firebase deploy`
- Conferir a proporção das telas: `python revisao/revisar.py`
- Ver sem login, com dados inventados: `/atelie?exemplo`

## Tendências da semana

O agente grava em `novidades/tendencias.json` e `novidades/img/`. O ateliê lê esse arquivo quando a dona abre, acrescenta o que é novo e faz a limpeza do banco.
