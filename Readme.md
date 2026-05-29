## Use Case — Itaú Exchange
O projeto é composto por três componentes principais:
- backend
- frontend
- database

Cada um dos módulos possui uma documentação própria em arquivo .md, detalhando as decisões que foram pensadas no decorrer do projeto.  
  
Atualmente, o sistema foi implementado como um monólito modular, principalmente por restrições de tempo e escopo do desafio. Não foi possível realizar o deploy em um ambiente cloud completo ou separar os serviços em containers distintos.

Apesar disso, a aplicação foi construída utilizando arquitetura hexagonal (ports and adapters), com forte separação de responsabilidades entre camadas.

Isso garante que a evolução para uma arquitetura de microserviços seja viável sem grandes refatorações, já que o domínio não está acoplado a frameworks ou infraestruturas específicas.

Além disso, o projeto segue princípios de SOLID, com destaque para o princípio de responsabilidade única, e utiliza injeção de dependência para reduzir acoplamento entre as camadas.

### Evolução para arquitetura em nuvem
A proposta de evolução para um ambiente cloud-native está documentada no arquivo ARCHITECTURE.md, incluindo o diagrama da solução.

Nele é possível observar como o sistema pode ser facilmente dividido em serviços independentes e executado em infraestrutura escalável, sem impacto significativo no domínio da aplicação. Deixei as respostas das perguntas feitas no repositorio junto ao desenho


📝 Nota final
Este projeto representa um MVP funcional, e não uma versão final de produção.

Existem débitos técnicos conhecidos, principalmente na área de observabilidade e estrutura de logs, que seriam priorizados em uma próxima iteração.

Devido ao prazo e à complexidade do desafio, o desenvolvimento foi concluído dentro do possível até a data combinada. Ainda assim, o projeto cobre as principais regras de negócio e decisões arquiteturais propostas no desafio.  

Espero que gostem, dei meu melhor e até varei umas noites de sono. Espero um feedback a altura, obrigadoooo! 
# itau-exchange
# itau-exchange
