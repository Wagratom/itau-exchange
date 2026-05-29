# 📊 Sistema de Ordens

---

## 🧠 1.2 Visão Estratégica

O objetivo não é apenas desenvolver um CRUD, mas construir uma base sólida considerando os seguintes pilares:

- Regras de negócio bem definidas
- Resiliência, considerando dependências externas instáveis
- Concorrência, garantindo consistência em operações financeiras
- Arquitetura, com foco em organização e escalabilidade

**Decisão:** priorizar a implementação correta do core da aplicação e documentar evoluções futuras de forma estruturada.

---

## 🚀 2. Fase inicial — Estrutura da aplicação

### 🎯 Objetivo

Disponibilizar uma API funcional com a estrutura base do projeto.

### ✔️ Checklist

- [X] Configuração do ambiente com Node.js e TypeScript
- [X] Estrutura inicial do projeto:
  - [X] application/
  - [X] domain/
  - [X] infra/

- [X] Endpoint de saúde:
  - [X] GET `/health`

---

## 🧱 3. Fase de domínio básico

### 🎯 Objetivo

Definir as entidades e regras de negócio centrais da aplicação.

---

### 🧱 Entidades

- [X] User
- [X] Asset
- [X] Order
- [X] Position

---

### 📜 Regras de Negócio

#### 🧾 Order

- [X] Deve conter:
  - símbolo (ITUB4, BTC, ETH)
  - tipo (COMPRA ou VENDA)
  - quantidade
  - preço

- [X] Ao ser criada, inicia com status `PENDENTE`
- [X] Para criar ordem `VENDA`, o usuário deve possuir posição no ativo

---

### ⚙️ Ciclo de vida da ordem

- [X] Apenas ordens `PENDENTE` podem ser `PROCESSANDO`
- [X] Apenas ordens `PROCESSANDO` podem ser `EXECUTADA`
- [X] Apenas ordens `PROCESSANDO` podem ser `REJEITADA`
- [X] Apenas ordens `PENDENTE` podem ser `CANCELADA`

---

### 💰 Position

Representa a quantidade de um ativo que o usuário possui.

- [X] Ao executar `COMPRA`, a quantidade aumenta
- [X] Ao executar `VENDA`, a quantidade diminui
- [X] Não é possível vender mais do que o disponível

---

## 🔌 4. Fase — Integração com serviço de cotações

### 🎯 Objetivo

Fornecer infraestrutura para obtenção de preços de ativos.

### ✔️ Checklist

- [X] Client HTTP para consumo do serviço
- [X] Serviço de consulta de preço por símbolo
- [X] Integração com fluxo de processamento

---

## ⚙️ 5. Fase — Processamento de ordens

### 🎯 Objetivo

Orquestrar o ciclo completo de execução das ordens.

---

### 🚀 Fluxo esperado

1. Ordem criada com status `PENDENTE`
2. Ordem enviada para fila de processamento
3. Consumidor inicia o processamento
4. Ordem muda para `PROCESSANDO`
5. Sistema valida posição do usuário
6. Sistema consulta cotação atual
7. Ordem é executada

---

### ✔️ Em caso de sucesso

8. Atualiza posição do usuário e status da ordem para `EXECUTADA` de forma consistente
9. Evento `OrderEXECUTADA` é publicado

---

### ❌ Em caso de falha

8. Ordem é atualizada para `REJEITADA`
9. Evento `OrderREJEITADA` pode ser publicado

---

## 📌 Observações

- Uso de filas para desacoplamento e processamento assíncrono
- Execução interna garantindo controle de consistência
- Atualização de posição e ordem tratadas como uma única operação lógica
- Eventos utilizados apenas para efeitos colaterais
- Consumers devem ser idempotentes
- Retry e DLQ para resiliência
- Logs estruturados para rastreabilidade

---

## 🧠 Insight importante

> Execução da ordem e atualização da posição devem ser tratadas como uma única operação de negócio.

---

## 🛡️ 6. Fase — Resiliência

### 🎯 Objetivo

Garantir robustez na integração com serviços externos.

### ✔️ Estratégias

- Retry com limite de tentativas
- Timeout
- Fallback controlado

### ✔️ Checklist

- [X] Retry implementado
- [X] Timeout
- [X] Ordem rejeitada em caso de falha
- [X] Cache opcional

---

## 🔁 7. Fase — Concorrência

### 🎯 Objetivo

Garantir consistência em cenários simultâneos.

### 🧠 Cenário

Usuário com 100 unidades envia duas ordens de venda de 80 simultaneamente.

### ✔️ Abordagem

- Processamento assíncrono com fila
- Validação de saldo no momento da execução

### ⚖️ Trade-off

- Simples para MVP
- Escalável para evolução futura

---

## 🧪 8. Fase — Testes

### 🎯 Objetivo

Garantir confiabilidade das regras de negócio.

### ✔️ Checklist

- [X] Testes unitários
- [ ] Testes de integração

### ✔️ Cenários

- Criação de ordem válida
- Venda sem saldo
- Falha na cotação
- Cancelamento de ordem

---

## ✅ Checklist final backend

- [X] Listar ativos disponíveis com cotação atual
- [X] Criar uma ordem de compra ou venda
- [X] Listar ordens do usuário
- [X] Detalhar uma ordem específica
- [X] Cancelar uma ordem pendente
- [X] Consultar posição do usuário em cada ativo (saldo)

---

## 🎨 9. Fase — Frontend (MVP)

### 🎯 Objetivo

Interface básica para interação.

### ✔️ Funcionalidades

- [X] Lista de ativos
- [X] Criar ordem
- [X] Listar ordens
- [X] Cancelar ordem
- [X] Visualizar posição

---

## 🏗️ Decisões técnicas

### Arquitetura

- Controllers → entrada HTTP
- Application/Services → orquestração
- Domain → regras de negócio
- Repositories → acesso a dados

---

### Comunicação externa

- API de cotação via HTTP
- Tratamento de falhas na camada de serviço

---

## ⚠️ Tratamento de falhas

- Retry automático
- Timeout
- Ordem rejeitada em caso de erro
- Nenhuma alteração de saldo em falhas

---

## 🔁 Concorrência

### ✔️ Comportamento esperado

- Apenas uma ordem executa
- Outra é rejeitada

### ✔️ Implementação

- Validação de saldo na execução
- Garantia de consistência

---

## 🚀 Evoluções futuras

- Mensageria avançada
- Múltiplos provedores de cotação
- Autenticação
- Observabilidade completa
- Escalabilidade horizontal
