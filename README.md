# Treino TAF

App de celular para seguir um plano de treino de 4 semanas para o TAF: academia de manhã, corrida e exercícios do teste à noite.

- Abre no treino do dia, com iniciar e registro de dor lombar no topo.
- Timers de EMOM, HIIT, tiros e simulado, com voz e bipe, contador de reps e tela sempre acesa.
- Academia com carga por série, cadência guiada, troca de exercício e descanso automático.
- Recordes de simulado separados do volume de treino e das cargas.
- Instala na tela inicial e funciona sem internet.

## Arquivos

| Arquivo | O que tem |
| --- | --- |
| `public/dados.js` | O plano: exercícios, semanas, dicas e frases |
| `public/motor.js` | Timers, voz, bipe, registros e ações |
| `public/feed.js` | Telas |
| `public/config.js` | Configurações |
| `public/nuvem.js` | Salva no celular e sincroniza com o Supabase |
| `supabase/schema.sql` | Tabelas e funções do banco |

`?demo=8` no fim do endereço abre com histórico de exemplo, sem salvar nada.

## Dados

Tudo é salvo primeiro no celular. Com a nuvem ligada, vai também para o Supabase, e o que foi feito sem internet é enviado quando a conexão volta. Em dois aparelhos, vale a edição mais nova de cada dia.

As tabelas são fechadas: a chave pública do app só chama `treino_ler` e `treino_salvar`, que exigem um código de acesso guardado como hash. Os treinos não ficam neste repositório.

Para instalar o banco, rode `supabase/schema.sql` no SQL Editor e defina o código, só com letras minúsculas e números:

```sql
insert into public.treino_acesso (id, codigo_hash)
values (1, extensions.crypt('seucodigo', extensions.gen_salt('bf')))
on conflict (id) do update set codigo_hash = excluded.codigo_hash;
```

O banco guarda uma cópia por dia em `treino_copias`, por 60 dias.

## Publicar

Cada push na `main` publica a pasta `public/` no GitHub Pages.
