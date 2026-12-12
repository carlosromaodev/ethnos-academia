# 2 · Arquitectura e publicação

## Estado observado e migração

O projecto usa Expo e React para a entrada web. O script build.cjs integra a Academia HTML e scripts existentes no resultado da compilação. A API em api/portal.js autentica uma demonstração e serve lib/academy.json. Os scripts de acesso, comunidade e programas usam armazenamento do navegador. vercel.json restringe origens de multimédia e ligações.

Preservar a entrada e rotas das outras unidades. Inventariar ligações antes de substituir a demonstração. Criar cliente HTTP comum e migrar por função. Não importar perfis, nomes, compras, sessões ou permissões fictícias. Importar apenas conteúdos revistos, com ensaio, relatório e correspondência de IDs. Invalidar sessões antigas na mudança. Remover entrada de demonstração da compilação pública e isolar exemplos em testes. Reproduzir os cabeçalhos necessários na VPS, pois a configuração Vercel não é aplicada automaticamente.

## Topologia proposta

~~~mermaid
flowchart LR
  U[Aluno ou equipa] -->|HTTPS| P[Caddy]
  P --> W[Web estática]
  P --> A[API Node.js]
  A --> B[(PostgreSQL privado)]
  B <--> J[Worker de tarefas]
  A <--> F[Operador de pagamentos]
  J --> G[Adaptadores de reuniões e avisos]
  U -->|Acesso autorizado| E[Gateway de media]
  E --> R[(R2 privado)]
  L[Estação local FFmpeg] -->|Envio autorizado| R
  B --> C[Cópia externa cifrada]
~~~

**Escolha inicial** — Monólito modular Node.js com TypeScript e PostgreSQL numa VPS Linux. Separar identidade, catálogo, turmas, aprendizagem, comunidade, comércio, agenda e operação por interfaces internas. Uma transacção local permite confirmar pagamento e conceder acesso em conjunto. Um processo de tarefas usa fila persistente no PostgreSQL com tentativas limitadas, espera crescente, bloqueio com expiração e fila de falhas. O processo web não espera por e-mail, provedor de reunião ou codificação. Evitar serviços adicionais até medir a necessidade.

Só o proxy publica a aplicação por HTTPS. Redireccionar HTTP. Restringir administração do servidor à rede de gestão. Banco e processos internos sem portas públicas. Usar ambientes isolados de desenvolvimento, homologação e produção, cada qual com chaves, buckets e contas de teste próprios. Separar ficheiros originais, versões publicadas, materiais e cópias.

## Cadeia do vídeo A03, A05 e A06

1. Operador verifica direitos de imagem, som e anexos. Regista origem, duração, idioma, hash e versão. Guardar original recuperável fora da única estação de preparação.
2. FFprobe valida formato e duração. FFmpeg local isolado gera HLS sob pedido a partir do original. Perfis iniciais 360p, 480p, 720p e 1080p até ao limite da fonte. Preservar proporção. Começar com H.264, áudio AAC, segmentos de 6 segundos e fotogramas-chave alinhados. Validar texto pequeno e voz em cada nível. Ajustar taxas com medições.
3. Produzir manifesto principal, variantes, legendas WebVTT revistas, transcrição temporal, imagem de capa e metadados de tamanho. Enviar por chave de versão imutável com autorização de escrita limitada. Validar hashes, duração, existência de todos os segmentos, sincronização e reprodução antes de activar a versão. Falha mantém a anterior disponível. Limpar envios incompletos com prazo.
4. A API verifica identidade, matrícula activa, edição, aula e janela de acesso. Concede autorização curta, limitada ao prefixo da versão, renovável enquanto válida a matrícula. Proposta de gateway na periferia com acesso privado ao R2, por exemplo Cloudflare Workers. Validar autorização **antes** de responder ou servir cache para cada manifesto, variante, segmento, legenda e anexo. Um link assinado apenas para o manifesto é insuficiente. Nunca expor chaves do bucket.
5. Preferir cookie de media seguro limitado ao domínio de media, emitido através de troca de autorização de uso único. Definir origens explícitas, credenciais, política de conteúdo e pedidos parciais. Validar em Safari com HLS nativo e browsers com leitor HLS compatível. Sem tokens duradouros no endereço. Expiração proposta de 5 minutos, com renovação antecipada. Revogação crítica consulta bloqueio no gateway. Se não renovar, pausar com posição guardada e opção de recuperar acesso.
6. Leitor começa em automático e adapta à largura de banda e memória intermédia. Poupança limita a 480p e evita pré-carregamento da próxima aula. Respeitar selecção manual, sugerir qualidade menor após falhas. Medir arranque, pausas e erros por variante sem identificar o aluno na telemetria. Controlo de acesso não impede gravação de ecrã.

## Integrações

**Pagamentos** — Adaptador para criar pedido, consultar, verificar notificação, reembolsar e reconciliar. Preferir componentes do operador para dados financeiros. Redireccionamentos não concedem acesso. Eventos persistidos de forma idempotente. Conferir diariamente com extracto e após restauro. Sem operador escolhido, trabalhar apenas em ambiente de testes.

**Primeiro adaptador, Google Meet** — Conectar conta organizadora com OAuth e permissões mínimas. Criar um espaço por sessão após primeira reserva paga, partilhado apenas entre reservas válidas dessa sessão. O calendário da Ethnos controla horários. Criar espaço não equivale a enviar convite de calendário. Se houver timeout após envio, verificar o resultado antes de repetir. Sem confirmação inequívoca, encaminhar para operação. Enviar aviso sem expor o link publicamente. Validar entrada e admissão pelo anfitrião. Rotacionar espaço comprometido. Preparar substituição de organizador e falha de autorização. Uma sessão colectiva deve respeitar o limite real do plano. No plano gratuito, considerar até 60 minutos com três ou mais participantes e reservar margem de entrada. Conferir [limites](https://support.google.com/meet/answer/7317473?hl=en) e [permissões](https://developers.google.com/workspace/meet/api/guides/authenticate-authorize) antes da activação.

## Custos e evolução

Cenário mensal de referência em USD, consultado em 12 de Dezembro de 2026. [VPS de 2 GiB](https://www.digitalocean.com/pricing/droplets) 12,00 mais [cópia diária](https://www.digitalocean.com/pricing/backups) 3,60. [R2 Standard](https://developers.cloudflare.com/r2/pricing/) com 100 GB médios e 10 GB gratuitos custa 1,35 a 0,015 por GB ou 1,67 à tarifa anunciada de 0,0185. Subtotal aproximado de 16,95 a 17,27. Revalidar preço e disponibilidade regional antes da contratação.

Contar todas as resoluções e originais guardados. Com segmentos de 6 segundos, 500 horas vistas representam cerca de 300 mil pedidos de segmentos de vídeo, mais áudio separado, manifestos, legendas e repetições. Orçamentar gateway, operações, cópias externas, domínio, mensagens, energia local, impostos, operador, suporte e manutenção à parte. Não assumir gateway gratuito. Comparar com [Stream](https://developers.cloudflare.com/stream/pricing/) se o trabalho de codificação e operação superar a poupança.

Medir latência a partir de Angola. Alertar a 70% e 90% do orçamento aprovado. Se houver pressão persistente de memória, CPU, disco ou ligações, optimizar consultas e filas, depois aumentar VPS ou separar banco. A VPS única constitui ponto de falha. Se a recuperação ensaiada não cumprir as metas, prever redundância antes de prometer disponibilidade.

## A09 · Contrato de videoconferência independente do fornecedor

A agenda, os participantes, a cobrança e os direitos pertencem à Ethnos. O domínio usa uma interface de videoconferência. Google Meet é apenas o primeiro adaptador. Um adaptador simulado é obrigatório para testes. Outros fornecedores dependem de integração e validação próprias.

| Operação do adaptador | Regra |
|---|---|
| Capacidades e disponibilidade | Resolver por conta, plano e região. Declarar duração, lotação incluindo anfitriões, admissão, espera, calendário, cancelamento, presença e gravação. Bloquear oferta incompatível antes da venda. |
| Criar ou consultar sala | Receber ID interno, chave de operação, organizador, início e fim. Devolver referência externa e estado. Enviar apenas dados necessários. |
| Remarcar ou cancelar | Se a função for indisponível, aplicar fluxo explícito de substituição, bloquear entrada antiga na Ethnos e confirmar encerramento externo com operador. |
| Obter entrada | Verificar a reserva, papel, sessão, janela temporal e domínio permitido. Separar entrada do anfitrião e participante. Não expor URL de gestão. |
| Receber eventos ou consultar estado | Validar origem e deduplicar por fornecedor, conta e evento. Se não houver eventos, reconciliar por consulta ou revisão manual. |

Persistir configuração de fornecedor com referência ao cofre de segredos. Guardar vínculo da sessão à configuração e sua versão, identificador externo, estado, última sincronização e histórico. Unicidade da referência por fornecedor e conta. Apenas um vínculo activo por sessão. Estados uniformes para pendência, pronto, falha recuperável, intervenção e cancelado. A API pública fornece entrada pela Ethnos sem exigir SDK do fornecedor.

Escolher padrão institucional e permitir substituição por oferta. Mudar o padrão só afecta novas sessões. Migrar uma sessão futura requer confirmação da equipa, verificação de capacidade, autorização para transferência de dados, criação verificada, troca atómica, comunicação e desactivação anterior. Nunca recriar automaticamente uma sessão paga noutro provedor após timeout. Registar indisponibilidade, renovar credenciais e oferecer alternativa autorizada ou remarcação. Gravação desligada por defeito.

Teste obrigatório — trocar o padrão entre dois adaptadores de capacidades diferentes. Uma reserva anterior mantém a sala. Uma nova usa o segundo. A confirmação duplicada não cria duas salas. O teste deve passar sem alterar o esquema de compras, matrículas, agenda ou o cliente.
