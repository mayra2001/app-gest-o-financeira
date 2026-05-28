import express from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import cors from 'cors';

const app = express();
const prisma = new PrismaClient();

// Configurações principais
app.use(cors()); // Libera o acesso para o seu celular
app.use(express.json()); // Permite ler JSON no corpo das requisições

// 2. Health-check
app.get('/', (req, res) => {
  res.json({ ok: true, name: "gestao-financeira-api" });
});

// --- ROTAS DE CATEGORIAS ---

// 3. Listar categorias
app.get('/categories', async (req, res) => {
  const categories = await prisma.category.findMany();
  res.json(categories);
});

// 4. Criar categoria
const categorySchema = z.object({
  name: z.string(),
  displayName: z.string(),
  icon: z.string(),
  background: z.string(),
  isIncome: z.boolean()
});

app.post('/categories', async (req, res) => {
  try {
    const data = categorySchema.parse(req.body);
    const category = await prisma.category.create({ data });
    res.status(201).json(category);
  } catch (error) {
    res.status(400).json({ error: "Dados inválidos", details: error.errors });
  }
});

// 5. Atualizar categoria
app.put('/categories/:id', async (req, res) => {
  const { id } = req.params;
  const { displayName } = req.body;
  const category = await prisma.category.update({
    where: { id },
    data: { displayName }
  });
  res.json(category);
});

// 6. Excluir categoria
app.delete('/categories/:id', async (req, res) => {
  const { id } = req.params;
  const category = await prisma.category.findUnique({ where: { id } });
  
  if (category?.isDefault) {
    return res.status(400).json({ error: "Categorias padrão não podem ser excluídas" });
  }

  await prisma.category.delete({ where: { id } });
  res.status(204).send();
});

// --- ROTAS DE TRANSAÇÕES ---

// Validação de Transação
const transactionSchema = z.object({
  description: z.string().min(1, "Descrição é obrigatória"),
  value: z.number().positive(),
  date: z.string().datetime(), // Espera ISO 8601
  categoryId: z.string().uuid()
});

// 7. Criar transação com validação
app.post('/transactions', async (req, res) => {
  try {
    const data = transactionSchema.parse(req.body);
    const transaction = await prisma.transaction.create({
      data,
      include: { category: true }
    });
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ error: "Dados inválidos", details: error.errors });
  }
});

// 8. Listar transações (IMPORTANTE: O gráfico usa essa rota!)
app.get('/transactions', async (req, res) => {
  const transactions = await prisma.transaction.findMany({
    include: { category: true }
  });
  res.json(transactions);
});

// 9. Excluir transação
app.delete('/transactions/:id', async (req, res) => {
  await prisma.transaction.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

app.listen(3000, () => console.log('🚀 Servidor rodando na porta 3000'));