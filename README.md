# Acadimia

App para acompanhar a evolução do peso e das medidas do corpo.

## O que tem

- Login com e-mail e senha ou com Google, e link para redefinir a senha.
- **Peso:** resumo (atual, variação, menor e maior), gráfico com período (10, 30 ou tudo), histórico com edição e exclusão.
- **Medidas:** boneco interativo com 11 partes do corpo, lista com a última medida de cada parte, gráfico e histórico por parte.
- **Admin:** quem tem o papel de admin vê todos os usuários e os registros deles (somente leitura).
- Tema claro e escuro, funciona como app no celular (PWA).

## Rodar no computador

```bash
npm install
npm run dev
```

## Firebase

O projeto usa o Firebase `acadimia-1994` (Authentication + Firestore).

1. **Login com Google:** Authentication → Sign-in method → Google → Ativar.
2. **Domínios:** Authentication → Settings → Authorized domains → adicione o domínio da Vercel.
3. **Regras:** copie `firestore.rules` em Firestore → Rules e publique.
4. **Admin:** em Firestore → `users/{seu uid}`, adicione o campo `role` (texto) com o valor `admin`.
   O documento `users/{uid}` é criado sozinho na primeira vez que a pessoa entra depois desta versão.

## Dados

Coleções (formato mantido da versão anterior):

- `weights`: `{ date: "AAAA-MM-DD", value: number, userId }`
- `measures`: `{ value: string, date: "AAAA-MM-DD", part, userId }`
- `users`: `{ email, displayName, photoURL, createdAt, lastLogin, role? }`
