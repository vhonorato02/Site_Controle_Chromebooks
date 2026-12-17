# HANDOFF — Anglo ChromeControl 3.0

- **Fork:** `vhonorato02/Site_Controle_Chromebooks` · **upstream:** `murilocatto/Site_Controle_Chromebooks`
- **PR:** https://github.com/murilocatto/Site_Controle_Chromebooks/pull/8 (`refactor/v2-direct-ux-darkmode` → `main`)
- **Atualizado:** 09/12/2026

## Decisões do dono do projeto
1. Sem tela de login.
2. Interface em preto e branco, Geist, temas claro/sistema/escuro.
3. A tarefa principal é emprestar ou devolver um Chromebook: os dois botões abrem o Balcão.
4. Banco de dados de verdade: nada de IndexedDB, seed, fila offline ou backup local (ADR 0003).

## Estado
- Servidor do balcão (`server/`) com API `/api/workspace` validada por zod e conta de operador no Supabase.
- Migrations 0001–0011 com rollback; 0010 exige MFA de admin e 0011 serializa repetições de entrega.
- Verificado em 09/12: `pnpm typecheck`, `pnpm lint`, `pnpm test` (129 testes), `pnpm build`, `pnpm audit` e `pnpm test:e2e` (4/4, desktop e mobile, com empréstimo e devolução vistos de outro navegador).

## Banco real (09/12/2026)
- Projeto Supabase Free `chromecontrol-anglo` (ref `<ref-do-projeto>`, Américas), na conta GitHub do dono. Migrations 0001–0011 aplicadas (banco novo): 4 tabelas, todas com RLS, 28 funções, gatilho de e-mail.
- Conta do balcão: e-mail da conta do balcão (guardado fora do git), perfil `operator` ativo. Senha no `.env` (ignorado pelo git) e cifrada por DPAPI em `.secrets/` (ignorado). A senha do banco também está só em `.secrets/` (DPAPI, usuário Windows atual).
- Teste com o banco real via `pnpm build && pnpm start`: `load` 200; criar Chromebook, entregar (reserva), devolver; devolução com versão velha recusada com 409; versão certa aceita. Equipamento de teste `TESTE-001` (histórico de 5 eventos) ficou no banco.

## Não verificado
- Interface no navegador contra o banco real (só a API foi exercitada); entrega com termo, foto e assinatura (Storage).
- MFA do admin (0010) e conta `admin` não criadas.
- Equipamento `TESTE-001` e seu histórico não foram removidos.

## Próximos passos (dependem do dono)
1. Merge do PR #8 (é do dono do upstream, `murilocatto`); só depois apagar a fork (irreversível).
2. Importar o inventário real e criar a conta `admin` com MFA.
3. Remover `TESTE-001` antes de uso real.

## 11/12/2026: site fora do ar após o #8 (corrigido no PR #10)
- Causa: a Vercel não roda o servidor Node; `/api/workspace` dava 404. Conserto: função da Vercel + liberação do aparelho por código do balcão (ADR 0003, adendo).
- PR https://github.com/murilocatto/Site_Controle_Chromebooks/pull/10 (branch `fix/vercel-api-balcao` no fork vhonorato02). Testado local contra o Supabase real; deploy real não verificado.
- Pendente (só quem tem acesso ao projeto Vercel do Murilo): cadastrar as 6 variáveis em Production (valores de `KIOSK_ACCESS_CODE` e `KIOSK_COOKIE_SECRET` gerados em `.secrets/vercel-env.txt`, fora do git), mergear o PR e conferir o site.

## 11/12/2026: migração para a conta do dono (Vercel no ar)
- **Repositório canônico:** `vhonorato02/Site_Controle_Chromebooks` (`main` = PR #8 + correção #10). O PR #10 em `murilocatto/...` segue aberto, sem necessidade.
- **Supabase:** já estava na conta do dono (org `vhonorato02's Org`, projeto `chromecontrol-anglo`, ref `<ref-do-projeto>`, us-east-1). Nada a migrar; migrations 0001–0011 aplicadas (4 tabelas, 28 funções), conta `operator` ativa.
- **Vercel:** projeto `anglo-chromebooks` no time do dono, ligado ao repositório do dono (push na `main` publica). URL: https://anglo-chromebooks.vercel.app
- 6 variáveis cadastradas em Production (sensíveis). Valores de `KIOSK_ACCESS_CODE` e `KIOSK_COOKIE_SECRET` em `.secrets/vercel-env.txt` (fora do git).
- Verificado em produção: home 200; `load` sem cookie 401; liberação por código 200; `load` com cookie 200 com dados do banco; tela "Liberar este aparelho" renderiza.
- Não verificado: fluxo completo no navegador logado (entregar/devolver), entrega com foto/assinatura (Storage), conta admin com MFA.
- Token temporário do Supabase usado na checagem foi revogado.
- **Liberação por link (11/12):** o usuário não quer digitar o código. Link `https://anglo-chromebooks.vercel.app/#liberar=<KIOSK_ACCESS_CODE>` libera o aparelho sozinho (fragmento não vai ao servidor, é apagado da barra). Guardado em `.secrets/link-liberar.txt` (fora do git). Testado em produção: abre direto no Balcão.

## 17/12/2026: acesso sem login nem código
- Decisão do dono: quem acessa já é interno; removidos o código de liberação, o cookie de aparelho e a tela "Liberar este aparelho". A API só confere mesma origem.
- `KIOSK_ACCESS_CODE` e `KIOSK_COOKIE_SECRET` não são mais usados: apagar das variáveis de produção do projeto de hospedagem.
- Risco aceito pelo dono: qualquer pessoa com o link acessa os dados do balcão (nomes, fotos e assinaturas de alunos, LGPD).
- A senha legada foi removida de todo o histórico git (17/12).
