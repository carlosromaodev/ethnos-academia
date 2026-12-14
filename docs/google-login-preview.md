# ETHNOS Academia · ensaio de login com Google

1. Usar um projecto **de teste** no Supabase, administrado pela equipa ETHNOS.
2. Em Google Auth Platform, usar um projecto da equipa e criar um cliente OAuth
   do tipo Aplicação Web. Configurar branding, manter o público externo em teste
   e autorizar apenas as contas de teste. Usar a URL de callback exibida pelo
   provedor Google no Supabase. Usar apenas os escopos de identidade
   (`openid`, `email`, `profile`).
3. No Supabase, habilitar o provedor Google e colocar o Client ID e o Client
   Secret nele. Não copiar o secret para o repositório ou para o navegador.
   Restringir os redirecionamentos permitidos ao endereço fixo:
   `https://<domínio-do-preview>/api/ethnos-google?action=callback`.
4. Na Vercel, configurar **somente para o Preview desta branch**:
   - `ETHNOS_GOOGLE_PREVIEW_ORIGIN`: URL HTTPS da branch, sem barra final;
   - `ETHNOS_GOOGLE_SUPABASE_URL`: URL HTTPS do projecto Supabase, sem barra final;
   - `ETHNOS_GOOGLE_SUPABASE_KEY`: chave publicável `sb_publishable_...`, nunca a chave secreta.
5. Abrir `/academia.html#entrar` no endereço exacto configurado. Verificar login
   e saída, cancelamento, volta sem iniciar login e ausência do botão na produção.
   Para testar de novo após mudar as variáveis, reconstruir apenas o Preview.

A página confirma somente a identidade de teste. A sessão é separada da
Academia, dura até 10 minutos e sai localmente sem deslogar a conta Google. Não
cria perfil nem atribui permissões. Não usar dados de alunos nem promover a
branch a produção; a ligação ao cadastro real precisa de decisão sobre vínculo,
consentimento, retenção e autorização de matrículas.

Testes locais: `node --test test/ethnos-google.test.cjs`, `npm run build`.
