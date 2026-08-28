# Supabase migrations

As migrations nesta pasta são a fonte versionada do modelo Lean orientado a Supabase/RLS.

Elas **não são autoaplicadas** por `pnpm`, Docker ou CI. Antes de qualquer aplicação: revisar SQL, criar backup, executar no Lab e comprovar que um membro da organização A não lê nem grava dados da organização B.

O primeiro artefato cria apenas o núcleo multiempresa. Ele não conecta Meta, WABA, WAHA, CAPI ou o número Haven.
