import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPayload } from 'payload'
import config from './payload.config'

const here = path.dirname(fileURLToPath(import.meta.url))
const rich = (paragraphs: readonly string[]): any => ({ root: { type: 'root', children: paragraphs.map((text) => ({ type: 'paragraph', version: 1, children: [{ type: 'text', version: 1, text, detail: 0, format: 0, mode: 'normal', style: '' }], direction: null, format: '', indent: 0 })), direction: null, format: '', indent: 0, version: 1 } })

const seed = async () => {
  const payload = await getPayload({ config })
  const email = process.env.PAYLOAD_ADMIN_EMAIL
  const password = process.env.PAYLOAD_ADMIN_PASSWORD
  if (!email || !password) throw new Error('Defina PAYLOAD_ADMIN_EMAIL e PAYLOAD_ADMIN_PASSWORD no .env antes do seed.')
  let admin = (await payload.find({ collection: 'users', where: { email: { equals: email } }, limit: 1 })).docs[0]
  if (!admin) admin = await payload.create({ collection: 'users', data: { email, password, name: 'Administrador demo', role: 'admin' } })
  let media = (await payload.find({ collection: 'media', limit: 1 })).docs[0]
  if (!media) media = await payload.create({ collection: 'media', data: { alt: 'Infraestrutura urbana para recolha de resíduos — imagem demonstrativa', caption: 'Imagem criada para a demonstração.', credits: 'Imagem demonstrativa' }, filePath: path.join(here, '../public/media/urban-waste-demo.png') })
  const news = [
    { slug:'modernizar-a-gestao-de-residuos', category:'Inovação urbana', featured:true, state:'published', pt:['Modernizar a gestão de resíduos: do reativo ao planeado','Conteúdo demonstrativo sobre como combinar infraestrutura, dados operacionais e manutenção.',['A modernização começa por conhecer a operação diária, não por substituir equipamento indiscriminadamente.','Neste cenário de demonstração, os indicadores apoiam a priorização de rotas, intervenções e capacidade.']], en:['Modernising waste management: from reactive to planned','Demonstration content on combining infrastructure, operational data and maintenance.',['Modernisation starts by understanding daily operations, not by replacing equipment indiscriminately.','In this demonstration scenario, indicators support route, intervention and capacity prioritisation.']] },
    { slug:'payt-e-equidade-urbana', category:'Tecnologia', featured:false, state:'published', pt:['PAYT: medição para decisões mais justas','Uma perspetiva demonstrativa sobre a ligação entre utilização, serviço e responsabilidade partilhada.',['Os sistemas PAYT dependem de regras claras, comunicação e tecnologia adequada ao contexto da cidade.','Os dados devem apoiar decisões transparentes e ser tratados com segurança.']], en:['PAYT: measurement for fairer decisions','A demonstration perspective on the link between use, service and shared responsibility.',['PAYT systems require clear rules, communication and technology suited to the city context.','Data should support transparent decisions and be handled securely.']] },
    { slug:'manutencao-preventiva-operacao', category:'Operação', featured:false, state:'published', pt:['Manutenção preventiva como parte da operação','Uma nota demonstrativa sobre reduzir paragens sem transformar a manutenção num processo opaco.',['Rotinas simples e registos consistentes ajudam equipas técnicas a antecipar intervenções.','A qualidade da manutenção é uma condição para a continuidade do serviço.']], en:['Preventive maintenance as part of operations','A demonstration note on reducing downtime without turning maintenance into an opaque process.',['Simple routines and consistent records help technical teams anticipate interventions.','Maintenance quality is a condition for service continuity.']] },
    { slug:'integracao-em-centros-urbanos', category:'Sustentabilidade', featured:false, state:'draft', pt:['Integração de equipamentos em centros urbanos','Rascunho demonstrativo: ainda não publicado no website público.',['Este artigo existe para demonstrar o fluxo de rascunho e pré-visualização autenticada.']], en:['Equipment integration in urban centres','Demonstration draft: not published on the public website.',['This article exists to demonstrate the authenticated draft and preview workflow.']] },
  ] as const
  for (const item of news) {
    const found = await payload.find({ collection:'news', where:{slug:{equals:item.slug}}, limit:1 })
    if (found.docs[0]) continue
    await payload.create({ collection:'news', locale:'pt', data:{ demoContent:true, title:item.pt[0], slug:item.slug, summary:item.pt[1], content:rich(item.pt[2]), featuredImage:media.id, socialImage:media.id, category:item.category, author:admin.id, publishedAt:new Date().toISOString(), featured:item.featured, seoTitle:item.pt[0], seoDescription:item.pt[1], _status:item.state as 'published'|'draft' } })
    await payload.update({ collection:'news', id:(await payload.find({collection:'news',where:{slug:{equals:item.slug}},limit:1})).docs[0].id, locale:'en', data:{ title:item.en[0], summary:item.en[1], content:rich(item.en[2]), seoTitle:item.en[0], seoDescription:item.en[1] } })
  }
  console.log('Seed concluído: 1 administrador, 1 imagem e 4 notícias (3 publicadas, 1 rascunho).')
  process.exit(0)
}
seed().catch((error) => { console.error(error); process.exit(1) })
