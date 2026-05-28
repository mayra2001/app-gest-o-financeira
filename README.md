# 💰 App de Gestão Financeira

Projeto de faculdade integrado com React Native, Node.js e Prisma.

## 🚀 Como rodar o projeto
1. Configure o `.env` no backend.
2. No backend: `npm install` e `npm start`.
3. No frontend: `npm install` e `npx expo start`.

## 🛠️ Documentação das Rotas (API)

### Transações
- **GET `/transactions`**: Lista todas as transações (usado no gráfico e histórico).
- **POST `/transactions`**: Cria uma nova transação.
- **DELETE `/transactions/:id`**: Exclui uma transação (acionado por toque longo no app).

### Categorias
- **GET `/categories`**: Lista as categorias.
- **POST `/categories`**: Cria uma categoria customizada.