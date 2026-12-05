# LEGENDS GARAGE

### MORE THAN CARS. A COLLECTION.

<img src ="assets/images/porsche-readme.jpg" width="780" >  


---

## 1. Sobre o projeto

O **Legends Garage** é um sistema web desenvolvido para o gerenciamento de uma coleção de automóveis e fabricantes.

A aplicação permite cadastrar, consultar, atualizar, excluir e organizar veículos e fabricantes por meio de duas APIs REST.

O sistema possui uma interface desenvolvida para facilitar o gerenciamento das informações, oferecendo recursos de pesquisa, filtragem e visualização dos dados cadastrados.

## 2. Objetivo

Desenvolver uma aplicação web que demonstre conhecimentos em desenvolvimento Front-End, integração com APIs REST, operações CRUD e testes de requisições utilizando o Postman.

O projeto também busca aplicar conceitos de manipulação do DOM, validação de formulários e organização de código.

## 3. Tecnologias utilizadas

<p align="left">
  <img src="https://img.shields.io/badge/HTML5-Estrutura-orange?logo=html5" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-Estilização-blue?logo=css3" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-Lógica-yellow?logo=javascript" alt="JavaScript">
  <img src="https://img.shields.io/badge/APIs-REST-green" alt="APIs REST">
  <img src="https://img.shields.io/badge/MockAPI-API%20REST-blue" alt="MockAPI">
  <img src="https://img.shields.io/badge/Postman-Testes-orange?logo=postman" alt="Postman">
  <img src="https://img.shields.io/badge/Git-Versionamento-red?logo=git">
  <img src="https://img.shields.io/badge/GitHub-Repositório-black?logo=github" alt="GitHub">
</p>

## 4. Funcionalidades

### 4.1 Veículos

- Cadastrar veículos.
- Consultar e listar veículos cadastrados.
- Buscar veículos por ID.
- Atualizar informações dos veículos.
- Excluir veículos.
- Pesquisar veículos.
- Filtrar veículos por categoria.
- Visualizar informações e indicadores da coleção.

### 4.2 Fabricantes

- Cadastrar fabricantes.
- Consultar e listar fabricantes cadastrados.
- Buscar fabricantes por ID.
- Atualizar informações dos fabricantes.
- Excluir fabricantes.

### 4.3 Dashboard

- Total de veículos cadastrados.
- Valor total da coleção.
- Total de fabricantes.
- Contagem de veículos por categoria.
- Informações sobre os cadastros.

## 5. Integração com APIs

O projeto utiliza duas APIs desenvolvidas na plataforma MockAPI, responsáveis pelo armazenamento e gerenciamento dos dados.

**URL base:**

```text
https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api
```

### API de veículos

```http
/veiculos
```

Responsável pelo gerenciamento dos automóveis cadastrados.

### API de fabricantes

```http
/fabricantes
```

Responsável pelo gerenciamento dos fabricantes cadastrados.

### Campos dos veículos

| Campo | Tipo |
|---|---|
| marca | Texto |
| modelo | Texto |
| ano | Número |
| preco | Número |
| potencia | Número |
| categoria | Categoria fixa |
| cor | Texto |

**Categorias disponíveis:** Esportivo, Clássico, Supercarro, SUV, Sedan e Outros.

### Campos dos fabricantes

| Campo | Tipo |
|---|---|
| nome | Texto |
| pais | Texto |
| ano_fundacao | Número |
| especialidade | Texto |
| descricao | Texto |

## 6. Operações CRUD

O gerenciamento dos registros utiliza os métodos HTTP:

| Operação | Método HTTP | Descrição |
|---|---|---|
| Create | POST | Cadastrar dados |
| Read | GET | Consultar dados |
| Update | PUT | Atualizar dados |
| Delete | DELETE | Excluir dados |

### Consultas GET

**GET geral** :consulta todos os registros de uma entidade.

```http
GET /veiculos
```

**GET por ID:** consulta um registro específico.

```http
GET /veiculos/5
```


A consulta por ID também é utilizada durante a edição para recuperar as informações do registro e preencher o formulário.

## 7. Testes com Postman

Foram realizados testes utilizando o Postman para verificar as requisições HTTP e o funcionamento das duas APIs.

A coleção de requisições foi exportada e armazenada no projeto:

```text
docs/postman.json
```

### Evidências dos testes

Os registros dos testes foram organizados em capturas de tela:

- **5 prints:** testes da API de veículos.
- **5 prints:** testes da API de fabricantes.
- **1 print:** teste adicional.

As evidências demonstram as requisições realizadas e suas respectivas respostas.

## 8. Estrutura do projeto

```text
LEGENDS-GARAGE/
│
├── assets/
│   └── images/
│       ├── porsche-destaque.jpg
│       └── porsche-readme.jpg
│
├── css/
│   └── style.css
│
├── js/
│   └── script.js
│
├── docs/
│   └── postman.json
│
├── index.html
│
└── README.md
```

---

<p align="center">
  <strong>LEGENDS GARAGE</strong><br>
  MORE THAN CARS. A COLLECTION.
</p>