# Treino TAF

App de celular para seguir um plano de treino de 4 semanas para o TAF: academia de manhã, corrida e exercícios do teste à noite. Depois das 4 semanas, entra a manutenção até a data da prova, com polimento nos 7 dias antes.

- Abre no treino do dia, com iniciar e registro de dor lombar no topo.
- Tiros com tempo-alvo calculado pelo melhor 12 min, e o tempo de cada um fica salvo.
- Timers de EMOM, HIIT, tiros e simulado, com voz e bipe, contador de reps e tela sempre acesa.
- Opção de mostrar o timer na tela bloqueada, como se fosse uma música.
- Academia com carga por série, cadência guiada, troca de exercício e descanso automático.
- Recordes de simulado separados do volume de treino e das cargas.
- Instala na tela inicial e funciona sem internet.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `public/dados.js` | O plano: exercícios, semanas, dicas e frases |
| `public/motor.js` | Timers, voz, bipe, registros e ações |
| `public/carga.js` | Dicas de carga da academia, calculadas com o que foi anotado |
| `public/feed.js` | Telas |
| `public/config.js` | Configurações |
| `public/senha.js` | Senha para abrir o app |
| `public/nuvem.js` | Salva no celular e sincroniza com o Supabase |
| `supabase/schema.sql` | Tabelas e funções do banco |

`?demo=8` no fim do endereço abre com histórico de exemplo, sem salvar nada.

## Dados

Tudo é salvo primeiro no celular. Com a nuvem ligada, vai também para o Supabase, e o que foi feito sem internet é enviado quando a conexão volta. Em dois aparelhos, vale a edição mais nova de cada dia.

As tabelas são fechadas: a chave pública do app só chama `treino_ler` e `treino_salvar`, que exigem um código de acesso guardado como hash. Os treinos não ficam neste repositório.

O app pede uma senha ao abrir, que é esse mesmo código. Na primeira vez o banco confere; depois o celular guarda um hash e abre sem internet. A senha tranca a tela, mas não criptografa o que está salvo no aparelho.

Para instalar o banco, rode `supabase/schema.sql` no SQL Editor e defina a senha. Escreva só com letras minúsculas e números, porque o app ignora maiúsculas e símbolos:

```sql
insert into public.treino_acesso (id, codigo_hash)
values (1, extensions.crypt('suasenha', extensions.gen_salt('bf')))
on conflict (id) do update set codigo_hash = excluded.codigo_hash;
```

O endereço e a chave **publishable** do Supabase não ficam no repositório. Cadastre em Settings → Secrets and variables → Actions como `SUPABASE_URL` e `SUPABASE_KEY`: a publicação cria o `public/env.js` com eles. Para rodar no PC, crie esse arquivo à mão:

```js
window.NUVEM={url:'https://SEU-PROJETO.supabase.co',chave:'sb_publishable_...'};
```

A chave publishable chega ao navegador de quem abre o site, porque é assim que o app fala com o banco. Quem protege os dados é o código de acesso. Nunca use aqui a chave `service_role` nem a senha do banco.

O banco guarda uma cópia por dia em `treino_copias`, por 60 dias.

## Publicar

Cada push na `main` publica a pasta `public/` no GitHub Pages.
