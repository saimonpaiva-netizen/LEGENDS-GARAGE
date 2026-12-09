# LEGENDS GARAGE
### MORE THAN CARS. A COLLECTION.

![Legends Garage](assets/images/porsche-readme.jpg)

---

## 1. Sobre o projeto

O Legends Garage é uma garagem digital voltada à organização de coleções automotivas. O sistema permite cadastrar, consultar, editar, excluir e filtrar veículos e fabricantes, além de acompanhar informações da coleção em um dashboard.

## 2. Objetivo

Desenvolver uma aplicação web que demonstre conhecimentos em desenvolvimento front-end e integração com API REST, utilizando requisições HTTP para gerenciar dados.

## 3. Tecnologias utilizadas

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![MockAPI](https://img.shields.io/badge/MockAPI-grey?style=for-the-badge)](https://mockapi.io/)
[![Postman](https://img.shields.io/badge/Postman-FF6C37?style=for-the-badge&logo=postman&logoColor=white)](https://www.postman.com/)
[![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)](https://git-scm.com/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/)

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura da aplicação |
| CSS3 | Estilização e responsividade |
| JavaScript | Lógica e manipulação do DOM |
| Fetch API | Comunicação com a API REST |
| MockAPI | Armazenamento dos dados |
| Postman | Testes das requisições HTTP |
| Git e GitHub | Controle de versão e hospedagem |

## 4. Funcionalidades

### 4.1. Veículos

- Cadastrar veículos.
- Listar veículos cadastrados.
- Pesquisar por marca, modelo ou ano.
- Filtrar por categoria.
- Consultar os dados pelo ID durante a edição.
- Editar informações.
- Excluir registros.

### 4.2. Fabricantes

- Cadastrar fabricantes.
- Editar informações.
- Excluir registros.

### 4.3. Dashboard

O painel apresenta informações calculadas a partir dos registros da API:

- Quantidade total de veículos.
- Valor total da coleção.
- Quantidade de categorias.
- Total de fabricantes.
- Último cadastro.

## 5. Tema e campos

O tema escolhido é uma coleção de veículos, organizada em duas entidades: veículos e fabricantes.

### 5.1. Veículos

| Campo | Tipo de dado | Descrição |
|---|---|---|
| marca | Texto | Marca do veículo |
| modelo | Texto | Modelo do veículo |
| ano | Número | Ano de fabricação |
| preco | Número | Valor do veículo |
| potencia | Número | Potência do veículo |
| categoria | Categoria fixa | Classificação do veículo |
| cor | Texto | Cor do veículo |

**Categorias disponíveis:**

- Esportivo
- Clássico
- Supercarro
- SUV
- Sedan
- Outros

### 5.2. Fabricantes

| Campo | Tipo de dado | Descrição |
|---|---|---|
| nome | Texto | Nome do fabricante |
| pais | Texto | País de origem |
| ano_fundacao | Número | Ano de fundação |
| especialidade | Categoria fixa | Área de especialidade |
| descricao | Texto | Descrição do fabricante |

**Especialidades disponíveis:**

- Esportivos
- Supercarros
- Luxo
- Clássicos
- SUVs
- Diversos

## 6. Integração com API REST

O Legends Garage utiliza uma API REST desenvolvida no MockAPI para armazenar e gerenciar os registros de veículos e fabricantes.

**URL base:**
https://mockapi.io/projects/6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api

| Recurso | Endpoint | Acesso |
|---|---|---|
| Veículos | `/veiculos` | [Consultar veículos](https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api/veiculos) |
| Fabricantes | `/fabricantes` | [Consultar fabricantes](https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api/fabricantes) |

### 6.1. Métodos HTTP

| Método | Funcionalidade |
|---|---|
| GET | Consultar registros |
| GET por ID | Consultar um registro específico |
| POST | Cadastrar registros |
| PUT | Atualizar registros |
| DELETE | Excluir registros |

As requisições são realizadas utilizando `fetch()` no JavaScript.

## 7. Validação e tratamento de dados

A aplicação possui validações para evitar o envio de campos obrigatórios vazios e valores numéricos inválidos.

Também utiliza funções auxiliares para normalizar textos, escapar caracteres HTML, formatar valores monetários e exibir mensagens ao usuário.

## 8. Testes com Postman

O Postman é utilizado para testar e documentar as requisições da API.

A coleção `LEGENDS GARAGE API` possui dez requisições:

- GET geral de veículos.
- GET de veículos por ID.
- POST de veículos.
- PUT de veículos.
- DELETE de veículos.
- GET de fabricantes.
- POST de fabricantes.
- PUT de fabricantes.
- DELETE de fabricantes.
- GET para teste da API.

A coleção contém descrições das requisições e exemplos de JSON para POST e PUT.

O arquivo exportado está previsto para a pasta `docs/`, com o nome `colecao-postman.json`.

## 9. Estrutura do projeto

```text
LEGENDS-GARAGE/
│
├── index.html
|
│    README.md
|
|         assets/images/
│            ├── porsche-destaque.jpg
│            └── porsche-readme.jpg
│
├── css/
│   └── style.css
│
├── docs/
│   └── colecao-postman.json
│
├── js/
│   └── script.js
```


## 10. Como executar o projeto

1. Clone ou baixe o repositório do GitHub.
2. Abra a pasta no Visual Studio Code.
3. Abra o arquivo `index.html`.
4. Execute utilizando a extensão Live Server.
5. Acesse a aplicação pelo navegador.

A conexão com a API MockAPI é necessária para consultar e manipular os registros.

## 11. Links do projeto

**Repositório GitHub:**

[LEGENDS GARAGE — Acessar repositório](https://github.com/saimonpaiva-netizen/LEGENDS-GARAGE)

**API REST — MockAPI:**

- [Consultar veículos](https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api/veiculos)
- [Consultar fabricantes](https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api/fabricantes)


**API REST - MOCKAPI:**

- [**URL base:**](https://mockapi.io/projects/6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api)
---
 

<p align="center">
  <strong>LEGENDS GARAGE</strong><br>
  MORE THAN CARS. A COLLECTION.
</p>