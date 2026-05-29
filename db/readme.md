# 🗄️ Escolha do banco de dados

## 🧠 Contexto do sistema

O sistema possui as seguintes características:

- Operações financeiras (ordens de compra e venda)  
- Controle de posição (saldo por ativo)  
- Necessidade de alta consistência  
- Cenários de concorrência  
- Uso de transações  

Além disso, há consultas frequentes como:

- Posições por usuário  
- Ordens por usuário  
- Histórico de ordens e posições  

---

## ⚙️ Decisão

Foi escolhido um banco de dados relacional, utilizando o PostgreSQL.

---

## 🧱 Justificativa

A escolha se baseia principalmente nos seguintes fatores:

### 🔒 Consistência e integridade

O sistema exige que operações como execução de ordem e atualização de posição sejam consistentes, evitando divergências de saldo.

---

### 🔁 Suporte a transações (ACID)

O PostgreSQL oferece suporte completo a transações ACID:

- **Atomicidade**: garante que operações ocorram por completo ou sejam revertidas  
- **Isolamento**: evita conflitos em operações concorrentes  
- **Durabilidade**: garante persistência dos dados mesmo em falhas  
- **Consistência**: mantém os dados sempre válidos após transações  

---

### ⚔️ Controle de concorrência

Cenários com múltiplas ordens simultâneas exigem:

- Controle transacional  
- Mecanismos de lock  
- Níveis de isolamento  

Esses recursos são nativos em bancos relacionais como o PostgreSQL.

## 🧠 Conclusão

A escolha do PostgreSQL foi baseada na necessidade de garantir consistência, integridade e controle de concorrência em um sistema financeiro.  

Seu suporte a transações ACID e modelo relacional tornam a solução adequada para lidar com operações críticas e dependência entre entidades.

