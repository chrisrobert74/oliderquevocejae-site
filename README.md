# O Líder que Você Já É — página de vendas (HTML + CSS + JS puros)

Sem Lovable, sem build, sem Node. O Netlify publica a pasta como está.

## Arquivos
- `index.html` — a página
- `styles.css` — todo o visual
- `main.js` — cronômetro, método interativo, formulário de leads
- `config.js` — **links, preço e dados editáveis (comece por aqui)**
- `privacidade.html` — política de privacidade (LGPD)
- `assets/` — capas PT e EN
- `netlify.toml` — configuração do Netlify

## Antes de publicar (obrigatório)
1. Abra `config.js` e troque `LINK_PT` e `LINK_EN` pelos **links reais de checkout da Greenn**
   (hoje estão com o texto-modelo `seu-link-pt` / `seu-link-en`).
2. Confira `LINK_PRINT` (Uiclap).
3. Preencha `CONTACT_EMAIL` (aparece na política de privacidade), e, se quiser, `WHATSAPP` e `LINKEDIN`
   (vazios = o botão/link não aparece).

## Publicar no Netlify
- Envie estes arquivos para o repositório do GitHub (raiz do repositório).
- No Netlify: **Build command** em branco · **Publish directory** = `.` (ponto).

## Leads
O formulário grava na tabela `sample_leads` do backend já existente (Lovable Cloud / Supabase), com os campos:
nome, e-mail, WhatsApp e idioma. O endereço e a chave pública estão em `config.js`.
O site continua funcionando sem o editor do Lovable, mas o banco de dados continua no mesmo lugar.
Para ver ou exportar os leads você ainda precisa acessar esse backend.
