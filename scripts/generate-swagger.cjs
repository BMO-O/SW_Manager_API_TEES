const fs = require('node:fs');
const path = require('node:path');
const ref = name => ({ $ref: `#/components/schemas/${name}` });
const json = schema => ({ 'application/json': { schema } });
const obj = (properties, required = []) => ({ type: 'object', properties, ...(required.length ? { required } : {}) });
const str = (example, extra = {}) => ({ type: 'string', ...(example === undefined ? {} : { example }), ...extra });
const integer = example => ({ type: 'integer', example });
const arr = items => ({ type: 'array', items });
const enums = values => ({ type: 'string', enum: values });
const race = enums(['HUMANO','TWILEK','TOGRUTA','WOOKIEE','ZABRAK','RODIANO','MON_CALAMARI','DATHOMIRIANO','DROIDE','DESCONHECIDA']);
const cls = enums(['JEDI','MESTRE_JEDI','SITH','LORDE_SITH','USUARIO_DA_FORCA','SOLDADO','OFICIAL','COMANDANTE','SENADOR','DIPLOMATA','CHANCELER','REI','CAVALEIRO_DE_REN','CONTRABANDISTA','PILOTO','CIVIL','DESCONHECIDO']);
const alliance = enums(['REPUBLICA','SEPARATISTA','IMPERIO','REBELDE','ORDEM_JEDI','ORDEM_SITH','PRIMEIRA_ORDEM','RESISTENCIA','CAVALEIROS_DE_REN','DESCONHECIDA']);
const role = enums(['USER','ADMIN']);
const characterFields = { id: str('luke'), nome: str('Luke Skywalker'), raca: { ...race, example:'HUMANO' }, classes: { ...arr(cls), example:['JEDI'] }, aliancas: { ...arr(alliance), example:['REBELDE'] }, planetaNatal: str('Tatooine') };
const { id, ...mutableFields } = characterFields;
const envelope = schema => obj({ data: schema, message: str() });
const schemas = {
  Error: obj({ status: str('error'), message: str('Dados de entrada inválidos.'), details: arr(obj({ field: str(), message: str() })) }),
  Character: obj({ ...characterFields, externalData: ref('ExternalCharacter') }, Object.keys(characterFields)),
  CreateCharacter: obj(characterFields, Object.keys(characterFields)), UpdateCharacter: obj(mutableFields),
  ExternalCharacter: obj({ name: str('Luke Skywalker'), externalId: str('1'), homeworld: str('Tatooine'), species: str('Human'), heightCm: { type:'number', nullable:true, example:172 }, massKg: { type:'number', nullable:true, example:77 }, hairColor: str('blond',{nullable:true}), eyeColor: str('blue',{nullable:true}), birthYear: str('19BBY',{nullable:true}), gender: str('male',{nullable:true}), filmsCount:integer(4) }),
  Hunter: obj({ id: str('hunter-1'), nome: str('Han Solo'), idade:integer(35), email:str('hunter@example.com',{format:'email'}), role, createdAt:str(undefined,{format:'date-time'}), updatedAt:str(undefined,{format:'date-time'}) }),
  Register: obj({ id:str('hunter-1'), nome:str('Han Solo'), idade:integer(35), email:str('hunter@example.com',{format:'email'}), senha:str('senhaForte123',{minLength:6,format:'password',writeOnly:true}) }, ['nome','idade','email','senha']),
  Login: obj({ email:str('hunter@example.com',{format:'email'}), senha:str('senhaForte123',{format:'password',writeOnly:true}) }, ['email','senha']),
  LoginResult: envelope(obj({ hunter:obj({ id:str(),nome:str(),email:str(),role }), token:str('JWT') })),
  RefreshResult: envelope(obj({ token:str('JWT') })),
  CaptureInput: { oneOf:[obj({characterId:str('luke')},['characterId']),obj({nome:str('Luke Skywalker')},['nome'])] },
  Capture: obj({ id:str(), hunterId:str(), characterId:str(), capturedAt:str(undefined,{format:'date-time'}) }),
  CaptureWithCharacter: { allOf:[ref('Capture'),obj({ character:ref('Character') })] },
  Catalog: obj({data:arr(ref('Character')),meta:obj({page:integer(1),limit:integer(10),total:integer(1)})}),
  Stats: obj({totalCharacters:integer(1),racesCount:{type:'object',additionalProperties:{type:'integer'}},classesCount:{type:'object',additionalProperties:{type:'integer'}},alliancesCount:{type:'object',additionalProperties:{type:'integer'}}}),
};
const paths = {};
const desc = {400:'Dados inválidos',401:'Não autenticado ou sessão inválida',403:'Acesso negado',404:'Recurso não encontrado',409:'Conflito ou limite de capturas',413:'Payload grande',429:'Limite de requisições',500:'Erro interno',503:'Serviço indisponível'};
const param = (name,where,schema,required=false) => ({name,in:where,required:where==='path'||required,schema});
const op = (route,method,tag,summary,{auth=false,body,success=200,result,errors=[400,429,500],params=[],description,cookie=false,setCookie=false}={}) => {
  const responses = { [success]: { description: success===204?'Sem conteúdo':'Sucesso', ...(result&&success!==204?{content:json(result)}:{}), ...(setCookie?{headers:{'Set-Cookie':{description:'refreshToken HttpOnly; enviado e renovado pelo navegador',schema:str()}}}:{}) } };
  for(const code of errors) responses[code]={description:desc[code],content:json(ref('Error'))};
  paths[route] ??= {}; paths[route][method] = { tags:[tag],summary,...(description?{description}:{}),...(auth?{security:[{bearerAuth:[]}]}:cookie?{security:[{refreshCookie:[]}]}:{}),...(params.length?{parameters:params}:{}),...(body?{requestBody:{required:true,content:json(body)}}:{}),responses };
};
const v='/api/v1'; const c=v+'/characters'; const a=v+'/auth'; const h=v+'/hunters'; const m=v+'/me';
const pid=param('id','path',str()); const captureId=param('capturaId','path',str());
const protectedErrors=[400,401,403,404,409,429,500];
const searchParams=[param('nome','query',str('Luke'),true)];
op(c,'get','Catálogo','Listar personagens',{params:[param('nome','query',str()),param('raca','query',race),param('classe','query',cls),param('alianca','query',alliance),param('page','query',{type:'integer',minimum:1,default:1}),param('limit','query',{type:'integer',minimum:1,maximum:50,default:10})],result:ref('Catalog')});
op(c+'/stats','get','Catálogo','Consultar estatísticas',{result:ref('Stats')});
op(c+'/swapi/search','get','SWAPI','Pesquisar dados externos',{params:searchParams,result:ref('ExternalCharacter'),errors:[400,404,429,503]});
op(v+'/swapi/search','get','SWAPI','Pesquisar dados externos (autenticado)',{auth:true,params:searchParams,result:ref('ExternalCharacter'),errors:[400,401,404,429,503]});
op(v+'/swapi/characters/{id}','get','SWAPI','Consultar personagem por ID externo',{auth:true,params:[param('id','path',str('1',{pattern:'^[0-9]+$'}))],result:ref('ExternalCharacter'),errors:[400,401,404,429,503]});
op(c+'/{id}','get','Catálogo','Buscar personagem por ID',{params:[pid],result:ref('Character'),errors:[400,404,429,500]});
op(c,'post','Catálogo','Cadastrar personagem (ADMIN)',{auth:true,body:ref('CreateCharacter'),success:201,result:envelope(ref('Character')),errors:protectedErrors});
op(c+'/{id}','put','Catálogo','Atualizar personagem (ADMIN)',{auth:true,params:[pid],body:ref('UpdateCharacter'),result:envelope(ref('Character')),errors:protectedErrors});
op(c+'/{id}/evolve','patch','Catálogo','Evoluir classe (ADMIN)',{auth:true,params:[pid],body:obj({fromClass:{...cls,example:'JEDI'},toClass:{...cls,example:'MESTRE_JEDI'}},['fromClass','toClass']),result:envelope(ref('Character')),errors:protectedErrors});
op(c+'/{id}','delete','Catálogo','Excluir personagem sem captura ativa (ADMIN)',{auth:true,params:[pid],success:204,errors:protectedErrors});
for(const r of [a+'/register',h+'/register',h]) op(r,'post','Autenticação','Cadastrar caçador USER',{body:ref('Register'),success:201,result:envelope(ref('Hunter')),errors:[400,409,429,500]});
for(const r of [a+'/login',h+'/login']) op(r,'post','Autenticação','Entrar e receber JWT e cookie HttpOnly',{body:ref('Login'),result:ref('LoginResult'),setCookie:true,errors:[400,401,429,500]});
for(const r of [a+'/me',m]) op(r,'get','Autenticação','Consultar perfil atual',{auth:true,result:envelope(ref('Hunter')),errors:[401,404,429,500]});
op(a+'/refresh-token','post','Autenticação','Renovar JWT e rotacionar cookie',{cookie:true,setCookie:true,result:ref('RefreshResult'),description:'Faça login no mesmo navegador. O cookie HttpOnly é enviado automaticamente; não preencha o token manualmente.',errors:[401,429,500]});
op(a+'/logout','post','Autenticação','Revogar JWT atual e refresh token',{auth:true,setCookie:true,result:obj({message:str()}),errors:[401,429,500]});
op(h+'/{id}/role','patch','Caçadores','Alterar papel (ADMIN)',{auth:true,params:[pid],body:obj({role:{...role,example:'ADMIN'}},['role']),result:envelope(ref('Hunter')),errors:protectedErrors});
for(const [route,params] of [[m+'/personagens/capturar',[]],[h+'/{id}/captures',[pid]]]) op(route,'post','Capturas','Capturar personagem local ou importar por nome completo',{auth:true,params,body:ref('CaptureInput'),success:201,result:envelope(ref('Capture')),description:'Máximo de seis capturas simultâneas e uma captura ativa por personagem. O caçador é identificado pelo JWT.',errors:[...protectedErrors,503]});
for(const [route,params] of [[m+'/personagens',[]],[h+'/{id}/team',[pid]]]) op(route,'get','Capturas','Listar capturas ativas',{auth:true,params,result:envelope(arr(ref('CaptureWithCharacter'))),errors:protectedErrors});
op(m+'/personagens/{capturaId}','delete','Capturas','Entregar captura (dono ou ADMIN)',{auth:true,params:[captureId],success:204,errors:protectedErrors});
op('/health','get','Infraestrutura','Verificar conexão com PostgreSQL',{result:obj({status:str('healthy'),uptime:{type:'number',example:42.5},timestamp:str(undefined,{format:'date-time'}),database:str('connected')}),errors:[503]});
paths['/health'].get.responses[503]={description:'PostgreSQL indisponível',content:json(obj({status:str('unhealthy'),timestamp:str(undefined,{format:'date-time'}),database:str('disconnected')}))};
const doc={openapi:'3.0.0',info:{title:'SW Manager API',version:'1.0.0',description:'Projeto final UFF — catálogo Star Wars, capturas, autenticação e infraestrutura.'},servers:[{url:'/'}],paths,components:{schemas,securitySchemes:{bearerAuth:{type:'http',scheme:'bearer',bearerFormat:'JWT'},refreshCookie:{type:'apiKey',in:'cookie',name:'refreshToken'}}}};
fs.writeFileSync(path.join(__dirname,'../src/main/config/swagger-output.json'),JSON.stringify(doc,null,2)+'\n');
