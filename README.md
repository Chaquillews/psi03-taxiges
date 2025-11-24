# PSI03 TaxiGes

## Entregas

### Sprint 1: *24 Abril*

- [ ] [US-1:](#user-story-1)    `gestor`    registar um táxi
- [ ] [US-2:](#user-story-2)    `gestor`    registar um motorista
- [ ] [US-3:](#user-story-3)    `gestor`    definir o preço por minuto do serviço de transporte

### Sprint 2: *9 Maio*

- [ ] [US-4:](#user-story-4)    `motorista` aceder à conta
- [ ] [US-5:](#user-story-5)    `motorista` requisitar um táxi para um turno
- [ ] [US-6:](#user-story-6)    `cliente`   pedir um táxi
- [ ] [US-7:](#user-story-7)    `motorista` aceitar um pedido de táxi
- [ ] [US-8:](#user-story-8)    `motorista` registar uma viagem com clientes
- [ ] [US-9:](#user-story-9)    `motorista` emitir uma fatura referente a uma viagem

### Sprint 2: *23 Maio*

- [ ] [US-10:](#user-story-10)  `gestor`    editar ou remover um táxi
- [ ] [US-11:](#user-story-11)  `gestor`    editar ou remover um motorista
- [ ] [US-12:](#user-story-12)  `gestor`    visualizar relatórios sobre táxis e motoristas
- [ ] [US-13:](#user-story-13)  `gestor`    visualizar relatórios sobre clientes e faturação

## Lista de coisas criadas

### Angular

| Tipo          | Pasta/Ficheiro        | Descrição                                 | Notas |
| :---:         | ---                   | ---                                       | --- |
| `component`   | app\dashboard-manager | apresenta o que o gestor pode fazer       | |
| `component`   | app\dashboard-driver  | apresenta o que o motorista pode fazer    | não implementado |
| `component`   | app\dashboard-client  | apresenta o que o cliente pode fazer      | não implementado |
| `interface`   | app\taxi.ts           | descreve o objeto Taxi                    | |

### Express

| Pasta         | Ficheiro              | Descrição             |
| ---           | ---                   | ---                   |
| models        | taxi.js               | entidade Taxi         |
| controllers   | taxiController.js     | endpoints Taxi        |

## Sprint 1

### User Story 1

Como *gestor*, quero poder **registar um táxi**, para que possa ser conduzido
por motoristas em viagens com clientes. Os critérios de aceitação são os
seguintes:

1. Deve ser possível preencher um formulário com os dados do táxi, com campos
provenientes da entidade Táxi;
2. A matrícula do táxi deve ser validada, não podendo, por exemplo, ter só
dígitos ou só letras;
3. A marca e o modelo do táxi devem poder ser selecionados a partir de listas
predefinidas;
4. O ano de compra do táxi deve ser anterior ou igual ao ano atual;
5. O nível de conforto do táxi deve satisfazer a RIA 16;
6. Após o registo, o táxi deve aparecer no topo da lista de táxis da empresa,
ordenada pela data de criação do registo (mais recente primeiro).

---

### User Story 2

Como *gestor*, quero poder **registar um motorista**, para que os táxis possam
ser conduzidos em viagens com clientes. Os critérios de aceitação são os
seguintes:

1. Deve ser possível preencher um formulário com os dados do motorista, com
campos provenientes das entidades Motorista, Pessoa, e Morada;
2. O ano de nascimento, NIF, género, e número da carta de condução do motorista
devem satisfazer, respetivamente, as RIA 6, 10, 11, e 12;
3. A localidade da morada do motorista deve poder ser automaticamente
preenchida a partir de um código postal válido;10
4. Após o registo, o motorista deve aparecer no topo da lista de motoristas da
empresa, ordenada pela data de criação do registo (mais recente primeiro).

---

### User Story 3

Como *gestor*, quero poder **definir o preço por minuto do serviço de**
**transporte**, para cobrar as viagens de táxi aos clientes. Os critérios de
aceitação são os seguintes:

1. Deve ser possível preencher um formulário com o preço por minuto para cada
nível de conforto de táxi, bem como o acréscimo percentual para o período das
21 horas da noite até às 6 horas da manhã (no período diurno não há acréscimo
de preço);
2. Os níveis de conforto devem satisfazer a RIA 16 e os respetivos preços por
minuto devem ser positivos, conforme a RIA 17;
3. Após a definição do preço por minuto, deve ser possível preencher um
formulário para calcular o custo de uma viagem fictícia com início numa hora e
fim noutra, eventualmente de dias consecutivos. Por exemplo, se o preço por
minuto de um táxi luxuoso for de 0.25€, e houver um agravamento de 20% durante
a noite, o custo de uma viagem entre as 20h e as 21h30 é de (60×0.25) +
(30×0.25×1.2) = 24.00€.

## Sprint 2

### User Story 4

---

### User Story 5

---

### User Story 6

---

### User Story 7

---

### User Story 8

---

### User Story 9

## Sprint 3

### User Story 10

---

### User Story 11

---

### User Story 12

---

### User Story 13
