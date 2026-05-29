## Pergunta 1

> Como esse serviço de cotação pode falhar aleatoriamente e apresentar latência variável.

### 🔄 Estratégia de Resiliência

Para lidar com falhas da API externa de cotação, foi implementada uma abordagem em camadas:

#### 1. 🧠 Cache em memória (TTL configurável)
- Primeira fonte de consulta
- Reduz chamadas para a API externa
- Melhora performance geral do sistema

#### 2. 🔁 Retry com timeout (até 3 tentativas)
- Em caso de falha na requisição externa
- Cada tentativa respeita um timeout configurável
- Aumenta a taxa de sucesso das chamadas e impede o código de ficar esperando por vários minutos

#### 3. 🗄️ Fallback em banco de dados
- Utilizado quando a API externa está indisponível
- Retorna o último valor persistido
- Garante continuidade do serviço

---

### 🔁 Atualização dos dados em cache

Quando o TTL do cache daquele ativo expira:

- O cache em memória é atualizado
- Os dados também são persistidos no banco de dados
- Isso garante que os valores permaneçam atualizados e consistentes

---

# Perguntas

## Pergunta 2
>João tem 100 unidades de ITUB4. No mesmo instante, ele envia duas ordens de venda de 80 unidades cada.
  
#### O que deveria acontecer?
- A primeira ordem é executada com sucesso (100 → 20)
- A segunda ordem deve ser rejeitada por falta de saldo (20 < 80)

#### O que a implementação faz nesse caso?
Garantimos a consistência dos dados utilizando o PostgreSQL e suas garantias ACID para evitar estados inválidos em cenários de concorrência.

As operações de compra e venda são executadas de forma atômica no banco de dados, podendo ser complementadas por transações para maior segurança.

Compras são tratadas com UPSERT, atualizando a posição existente e recalculando o preço médio.  
Vendas utilizam UPDATE com condição para evitar saldo negativo e erro por concorrência.

#### Quais são os trade-offs da sua abordagem?

Como trade-off, há uma dependência maior do banco de dados para garantir regras de negócio críticas, o que pode gerar maior contenção (locks) e impactar a escalabilidade em cenários de alta concorrência.

Outro trade-off foi a utilização de cache em memória. Com isso, passamos a lidar com uma leve inconsistência eventual, mas, em contrapartida, ganhamos desempenho e redução significativa de latência nas operações de leitura.
