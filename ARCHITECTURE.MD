# Arquitetura da Aplicação

## Diagrama de arquitetura com legenda explicando cada componente e sua função

A aplicação pode ser acessada tanto via API quanto por meio de um frontend web. Em ambos os casos, seguimos os mesmos princípios: segurança na borda, backend isolado, processamento assíncrono e consistência de dados.  
>Ambos os fluxos seguem os mesmos princípios de segurança, escalabilidade e resiliência.


#### Fluxo do Site (Frontend)

O cliente acessa a aplicação através do DNS gerenciado pelo `Amazon Route 53`, que resolve para uma distribuição do `Amazon CloudFront`.

O CloudFront é responsável por entregar o frontend estático hospedado em um bucket do `Amazon S3`, reduzindo latência e melhorando a performance global.

Além disso, o CloudFront atua como primeira camada de proteção, integrando-se ao `AWS WAF` e aos mecanismos automáticos de mitigação de `DDoS` da AWS.

A partir do carregamento da aplicação no navegador, todas as requisições dinâmicas são realizadas via BFF (Backend for Frontend), que centraliza a comunicação com os serviços backend e aplica regras específicas para o frontend.

#### Fluxo da API (Opcional )

Para consumo direto da API, o cliente também acessa via Amazon Route 53, que direciona para o Amazon `API Gateway`.

Antes de atingir a aplicação, as requisições passam pela camada de proteção com WAF e mitigação de `DDoS`, garantindo filtragem de tráfego malicioso ainda na borda.


#### Camada de Entrada (Comum)

Independentemente da origem (frontend ou API), todas as requisições seguem pelo mesmo fluxo após a validação inicial.

O `API Gateway` aplica controle de acesso por meio de `Usage Plans` e `API Keys`, permitindo gerenciar clientes e limitar consumo. Além disso, utilizamos um Lambda Authorizer para autenticação adicional.

> Somente requisições autenticadas e autorizadas seguem para o backend.

#### Order Service — Camada inicial

As requisições são tratadas pelo Order Service, executado em Amazon ECS com AWS Fargate. Esse serviço é responsável por validar os dados recebidos, criar a ordem e persistir as informações no banco de dados.

Neste estágio, o sistema retorna rapidamente uma resposta ao cliente, indicando sucesso ou falha na criação da ordem, sem depender do processamento completo da operação. Essa abordagem foi adotada para garantir baixa latência na entrada, evitando limitações de timeout do API Gateway e melhorando a experiência do usuário.

#### Serviço de Cotação

O serviço de cotação foi desacoplado do core da aplicação devido à sua alta instabilidade e dependência de sistemas externos, além do alto volume de requisições por segundo.

Esse desacoplamento permite escalar o serviço de forma independente e implementar estratégias como fallback, retry e múltiplos provedores de dados. Além disso, é possível realizar transformações e normalização das respostas antes de enviá-las para o sistema principal, evitando que o core fique acoplado a integrações externas.


#### Serviço de Processamento
Após a criação da ordem, ela é enviada para uma fila Amazon SQS. Em seguida, um serviço de processamento consome essas mensagens de forma assíncrona.

Essa abordagem permite separar a camada de entrada da camada de processamento, possibilitando escalabilidade independente entre os componentes. Em cenários de alto volume, apenas o serviço responsável pela ingestão precisa escalar, evitando sobrecarga desnecessária nos componentes de processamento e reduzindo custos operacionais.


#### Execução da Ordem
Após a criação da ordem, ela é enviada para uma fila Amazon SQS. A partir desse momento, o processamento ocorre de forma assíncrona, desacoplando completamente a camada de entrada da camada de execução.

Um consumidor dedicado realiza a leitura dessa fila e dispara a execução da ordem. Esse consumidor é implementado através de uma função AWS Lambda, responsável por orquestrar o fluxo de processamento.

Durante a execução, o sistema recupera os dados da ordem no banco de dados, consulta o serviço externo de cotações par


#### Tratamento de falhas
Caso ocorra um erro de regra de negócio (como saldo insuficiente ou inconsistência de dados), a ordem é marcada como rejeitada.

Em cenários de falha inesperada ou erro não tratado, a mensagem é redirecionada para uma fila de DLQ (Dead Letter Queue). Essa fila é monitorada por mecanismos de alerta que podem gerar incidentes críticos ou notificar os responsáveis via e-mail, garantindo visibilidade imediata de problemas em produção.

#### Consistência e Integridade

Por se tratar de um sistema financeiro, a consistência dos dados é tratada como prioridade absoluta. Todas as operações de atualização são executadas de forma atômica no banco de dados, garantindo que não existam estados intermediários inválidos, mesmo em cenários de concorrência ou falha parcial do sistema.


A arquitetura foi projetada para ser resiliente, escalável e segura. O uso de processamento assíncrono melhora a performance percebida pelo usuário, enquanto o isolamento do backend e as múltiplas camadas de proteção garantem a integridade do sistema. Além disso, a separação entre entrada e processamento permite otimização de custos e melhor adaptação a cenários de alta carga.

![Desenho](./desenho.png)


## Quais alternativas você considerou e por que descartou?

***Escolha dos Serviços AWS***  

A arquitetura foi desenhada considerando dois padrões principais recomendados pela AWS para aplicações escaláveis: `API Gateway` + `Lambda` e `Load Balancer` + `ECS`.

Dado o volume estimado de `~1.000` ordens por segundo e a expectativa de crescimento, a abordagem com API Gateway e Lambda foi descartada. Considerando um tempo médio de execução de `~500ms` por requisição, seria necessário sustentar centenas de execuções concorrentes de Lambda apenas na camada de entrada. Isso aumentaria o risco de `throttling`, além de elevar custos e complexidade operacional à medida que o sistema cresce.

Por esse motivo, optei por uma arquitetura baseada em `Elastic Load Balancing (ALB)` com Amazon `ECS` utilizando `AWS Fargate`. Essa abordagem oferece maior previsibilidade de escala, controle de recursos e melhor adequação para cargas sustentadas e de alta volumetria.

***Autenticação e Autorização***  
Para autenticação, prefiro utilizar o `Amazon Cognito`, que oferece uma solução totalmente gerenciada, com suporte a login federado (Google, Microsoft, entre outros), ele iria performar bastante o desenvolvimento do projeto por conta das integrações ja prontas e por ser gerenciado da `AWS`

No entanto, optei por um Lambda Authorizer, so porque já e um padrão já utilizado no banco


***Banco de Dados***

Na camada de persistência, avaliamos o uso de Amazon Aurora e `Amazon RDS` + `Postgres`.

O Aurora oferece vantagens como auto scaling, melhor performance e maior nível de automação. Porém, para o contexto atual do projeto, o Amazon RDS atende plenamente aos requisitos com um `custo mais controlado`.

Dessa forma, priorizei o `custo`, mantendo a possibilidade de migração futura para Aurora conforme a necessidade de escala e resiliência aumente.

#### Como a arquitetura protege os dados e as operações dos clientes?
Toda a aplicação backend roda em uma VPC privada, garantindo isolamento completo da internet.

Os serviços de aplicação executam em subnets privadas, sem exposição direta ao acesso externo. O único ponto de entrada do sistema é controlado por camadas de segurança como `API Gateway`, `WAF` e `autenticação`, garantindo que nenhuma requisição alcance os serviços internos sem validação prévia.

O serviço de cotação é uma dependência externa e, por isso, é acessado de forma controlada pelo backend, sem exposição direta ao cliente.

Além disso, os logs da aplicação são armazenados no `Amazon CloudWatch` com criptografia em repouso utilizando `AWS KMS`, garantindo proteção das informações mesmo em nível de observabilidade.

#### Como você investigaria? Quais logs, métricas ou alarmes te ajudariam?
A aplicação é instrumentada com logs estruturados por etapas do fluxo de execução, permitindo identificar exatamente em qual ponto uma falha ocorreu durante o processamento de uma requisição.

Em caso de erro, os logs registram a etapa atual e o contexto da operação, facilitando a rastreabilidade do problema até a causa raiz.

Como melhoria futura, seria importante adicionar um `Correlation ID` propagado entre todos os serviços e camadas do sistema, permitindo rastrear uma requisição de ponta a ponta de forma distribuída. Isso aumentaria significativamente a observabilidade em cenários com múltiplos serviços assíncronos. Também iremos adicionar um currelation id
caso os logs não fiquem sequenciais


Dava para adotar métricas e dashboards em ferramentas como `Amazon CloudWatch`, `DataDog`, `Grafana` e outras ferramentas de `APM`.



#### Estimativa de custos — principais componentes

A arquitetura foi desenhada com foco em escalabilidade e resiliência, priorizando serviços gerenciados da AWS. A estimativa abaixo considera um cenário inicial com crescimento progressivo de uso.

O maior custo do sistema está concentrado no processamento de requisições e não na infraestrutura base.
