
const API_BASE = "https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api";
const API_VEICULOS = `${API_BASE}/veiculos`;
const API_FABRICANTES = `${API_BASE}/fabricantes`;

let editandoVeiculo = null;
let editandoFabricante = null;
let temporizadorMensagem;

const selecionar = seletor => document.querySelector(seletor);
const selecionarTodos = seletor => document.querySelectorAll(seletor);

function normalizarTexto(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

function escaparHTML(valor) {
    const caracteres = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    return String(valor ?? "").replace(/[&<>"']/g, caractere => caracteres[caractere]);
}

function formatarMoeda(valor) {
    const numero = Number(valor);

    return (Number.isFinite(numero) ? numero : 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function mostrarMensagem(mensagem, tipo = "sucesso") {
    let elemento = selecionar("#mensagem-sistema");

    if (!elemento) {
        elemento = document.createElement("div");
        elemento.id = "mensagem-sistema";
        elemento.setAttribute("role", "status");
        elemento.setAttribute("aria-live", "polite");

        Object.assign(elemento.style, {
            position: "fixed",
            top: "20px",
            right: "20px",
            zIndex: "9999",
            padding: "14px 20px",
            borderRadius: "5px",
            color: "#ffffff",
            fontFamily: "Arial, sans-serif",
            fontSize: "14px",
            maxWidth: "350px"
        });

        document.body.appendChild(elemento);
    }

    clearTimeout(temporizadorMensagem);

    elemento.textContent = mensagem;
    elemento.style.backgroundColor = tipo === "erro" ? "#b3261e" : "#218838";
    elemento.style.display = "block";

    temporizadorMensagem = setTimeout(() => {
        elemento.style.display = "none";
    }, 3500);
}

async function requisicaoAPI(url, metodo = "GET", dados = null) {
    const configuracao = {
        method: metodo,
        headers: {
            Accept: "application/json"
        }
    };

    if (dados !== null) {
        configuracao.headers["Content-Type"] = "application/json";
        configuracao.body = JSON.stringify(dados);
    }

    const resposta = await fetch(url, configuracao);
    const texto = await resposta.text();

    let resultado = null;

    if (texto) {
        try {
            resultado = JSON.parse(texto);
        } catch {
            resultado = texto;
        }
    }

    if (!resposta.ok) {
        throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    return resultado;
}

async function buscarVeiculoPorId(id) {
    try {
        return await requisicaoAPI(
            `${API_VEICULOS}/${encodeURIComponent(id)}`
        );
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível encontrar esse veículo.", "erro");
        return null;
    }
}

async function buscarFabricantePorId(id) {
    try {
        return await requisicaoAPI(
            `${API_FABRICANTES}/${encodeURIComponent(id)}`
        );
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível encontrar esse fabricante.", "erro");
        return null;
    }
}

function criarCardVeiculo(veiculo) {
    return `
        <article class="vehicle-card">
            <div class="vehicle-card-content">

                <span class="vehicle-category">
                    ${escaparHTML(veiculo.categoria)}
                </span>

                <h3>
                    ${escaparHTML(veiculo.marca)}
                    ${escaparHTML(veiculo.modelo)}
                </h3>

                <p><strong>Ano:</strong> ${escaparHTML(veiculo.ano)}</p>
                <p><strong>Potência:</strong> ${escaparHTML(veiculo.potencia)} CV</p>
                <p><strong>Cor:</strong> ${escaparHTML(veiculo.cor)}</p>

                <strong>${formatarMoeda(veiculo.preco)}</strong>

            </div>

            <div class="vehicle-card-actions">

                <button
                    type="button"
                    data-acao="editar-veiculo"
                    data-id="${escaparHTML(veiculo.id)}">
                    EDITAR
                </button>

                <button
                    type="button"
                    class="delete-button"
                    data-acao="excluir-veiculo"
                    data-id="${escaparHTML(veiculo.id)}">
                    EXCLUIR
                </button>

            </div>
        </article>
    `;
}

function renderizarVeiculos(lista, destino) {
    const elemento = selecionar(destino);

    if (!elemento) return;

    const html = lista.length
        ? lista.map(criarCardVeiculo).join("")
        : `
            <div class="empty-state">
                <h3>NENHUM VEÍCULO ENCONTRADO</h3>
                <p>Cadastre um veículo para sua coleção.</p>
            </div>
        `;

    elemento.innerHTML = html;
}

function criarCardFabricante(fabricante) {
    return `
        <article class="manufacturer-card">

            <h3>${escaparHTML(fabricante.nome)}</h3>

            <p>
                <strong>País:</strong>
                ${escaparHTML(fabricante.pais)}
            </p>

            <p>
                <strong>Fundação:</strong>
                ${escaparHTML(fabricante.ano_fundacao)}
            </p>

            <p>
                <strong>Especialidade:</strong>
                ${escaparHTML(fabricante.especialidade)}
            </p>

            <p>${escaparHTML(fabricante.descricao)}</p>

            <div class="manufacturer-card-actions">

                <button
                    type="button"
                    data-acao="editar-fabricante"
                    data-id="${escaparHTML(fabricante.id)}">
                    EDITAR
                </button>

                <button
                    type="button"
                    class="delete-button"
                    data-acao="excluir-fabricante"
                    data-id="${escaparHTML(fabricante.id)}">
                    EXCLUIR
                </button>

            </div>

        </article>
    `;
}

function renderizarFabricantes(lista) {
    const html = lista.length
        ? lista.map(criarCardFabricante).join("")
        : `
            <div class="empty-state">
                <h3>NENHUM FABRICANTE CADASTRADO</h3>
                <p>Cadastre um fabricante para exibi-lo aqui.</p>
            </div>
        `;

    [
        "#lista-fabricantes-colecao",
        "#lista-fabricantes"
    ].forEach(destino => {
        const elemento = selecionar(destino);

        if (elemento) {
            elemento.innerHTML = html;
        }
    });
}

function atualizarDashboard(veiculos, fabricantes) {
    const valorTotal = veiculos.reduce(
        (total, veiculo) => total + Number(veiculo.preco || 0),
        0
    );

    // Categorias desconhecidas também são agrupadas em Outros.
    const categorias = new Set(
        veiculos.map(veiculo => obterCategoria(veiculo.categoria))
    );

    const ultimo = veiculos[veiculos.length - 1];

    const dados = {
        "#total-veiculos": veiculos.length,
        "#valor-colecao": formatarMoeda(valorTotal),
        "#total-categorias": categorias.size,
        "#total-fabricantes": fabricantes.length,
        "#ultimo-cadastro": ultimo
            ? `${ultimo.marca} ${ultimo.modelo}`
            : "Nenhum"
    };

    Object.entries(dados).forEach(([id, valor]) => {
        const elemento = selecionar(id);

        if (elemento) {
            elemento.textContent = valor;
        }
    });
}

// Classifica as categorias recebidas da API.
function obterCategoria(categoria) {
    const nome = normalizarTexto(categoria);

    if (nome.includes("esportivo")) return "esportivo";
    if (nome.includes("classico")) return "classico";
    if (nome.includes("supercarro")) return "supercarro";
    if (nome === "suv" || nome === "suvs") return "suv";
    if (nome === "sedan") return "sedan";

    return "outros";
}

function atualizarContagemCategorias(veiculos) {
    const contagens = {
        esportivo: 0,
        classico: 0,
        supercarro: 0,
        suv: 0,
        sedan: 0,
        outros: 0
    };

    veiculos.forEach(veiculo => {
        contagens[obterCategoria(veiculo.categoria)]++;
    });

    Object.entries(contagens).forEach(([categoria, quantidade]) => {
        const elemento = selecionar(`#contagem-${categoria}`);

        if (elemento) {
            elemento.textContent = quantidade;
        }
    });
}

async function atualizarSistema() {
    const [respostaVeiculos, respostaFabricantes] = await Promise.all([
        requisicaoAPI(API_VEICULOS),
        requisicaoAPI(API_FABRICANTES)
    ]);

    const veiculos = Array.isArray(respostaVeiculos)
        ? respostaVeiculos
        : [];

    const fabricantes = Array.isArray(respostaFabricantes)
        ? respostaFabricantes
        : [];

    renderizarVeiculos(veiculos, "#lista-veiculos");
    renderizarVeiculos(veiculos, "#lista-veiculos-concessionaria");
    renderizarFabricantes(fabricantes);

    atualizarDashboard(veiculos, fabricantes);
    atualizarContagemCategorias(veiculos);
}

async function atualizarAposOperacao(mensagem) {
    try {
        await atualizarSistema();
        mostrarMensagem(mensagem);
    } catch (erro) {
        console.error(erro);
        mostrarMensagem(
            "Dados alterados, mas não foi possível atualizar as listas.",
            "erro"
        );
    }
}

function obterDadosVeiculo() {
    return {
        marca: selecionar("#marca").value.trim(),
        modelo: selecionar("#modelo").value.trim(),
        ano: Number(selecionar("#ano").value),
        preco: Number(selecionar("#preco").value),
        potencia: Number(selecionar("#potencia").value),
        categoria: selecionar("#categoria").value,
        cor: selecionar("#cor").value.trim()
    };
}

function validarVeiculo(veiculo) {
    const anoAtual = new Date().getFullYear();

    const categoriasValidas = [
        "Esportivo",
        "Clássico",
        "Supercarro",
        "SUV",
        "Sedan",
        "Outros"
    ];
return Boolean(
    veiculo.marca &&
    veiculo.modelo &&
    Number.isInteger(veiculo.ano) &&
    veiculo.ano >= 1880 &&
    veiculo.ano <= anoAtual + 1 &&
    Number.isFinite(veiculo.preco) &&
    veiculo.preco > 0 &&
    veiculo.preco <= 1000000000 &&
    Number.isFinite(veiculo.potencia) &&
    veiculo.potencia > 0 &&
    categoriasValidas.includes(veiculo.categoria) &&
    veiculo.cor
);
}

async function cadastrarVeiculo(evento) {
    evento.preventDefault();

    const dados = obterDadosVeiculo();

    if (!validarVeiculo(dados)) {
        mostrarMensagem(
            "Preencha os campos corretamente e confira os números.",
            "erro"
        );
        return;
    }

    const editando = editandoVeiculo !== null;

    const url = editando
        ? `${API_VEICULOS}/${encodeURIComponent(editandoVeiculo)}`
        : API_VEICULOS;

    try {
        await requisicaoAPI(url, editando ? "PUT" : "POST", dados);

        selecionar("#form-veiculo").reset();
        restaurarFormularioVeiculo();

        await atualizarAposOperacao(
            editando
                ? "Veículo atualizado com sucesso!"
                : "Veículo cadastrado com sucesso!"
        );
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível salvar o veículo.", "erro");
    }
}

async function editarVeiculo(id) {
    const veiculo = await buscarVeiculoPorId(id);

    if (!veiculo) return;

    editandoVeiculo = veiculo.id;

    const campos = {
        "#marca": veiculo.marca,
        "#modelo": veiculo.modelo,
        "#ano": veiculo.ano,
        "#preco": veiculo.preco,
        "#potencia": veiculo.potencia,
        "#categoria": veiculo.categoria,
        "#cor": veiculo.cor
    };

    Object.entries(campos).forEach(([seletor, valor]) => {
        const campo = selecionar(seletor);

        if (campo) {
            campo.value = valor ?? "";
        }
    });

    abrirSecao("concessionaria");
    abrirAba("veiculos");

    const botao = selecionar("#form-veiculo button[type='submit']");

    if (botao) {
        botao.textContent = "SALVAR ALTERAÇÕES";
    }

    selecionar("#form-veiculo").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function restaurarFormularioVeiculo() {
    editandoVeiculo = null;

    const botao = selecionar("#form-veiculo button[type='submit']");

    if (botao) {
        botao.textContent = "CADASTRAR VEÍCULO";
    }
}

async function excluirVeiculo(id) {
    if (!confirm("Deseja realmente excluir este veículo?")) return;

    try {
        await requisicaoAPI(
            `${API_VEICULOS}/${encodeURIComponent(id)}`,
            "DELETE"
        );

        await atualizarAposOperacao("Veículo excluído com sucesso!");
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível excluir o veículo.", "erro");
    }
}

function obterDadosFabricante() {
    return {
        nome: selecionar("#nome-fabricante").value.trim(),
        pais: selecionar("#pais-fabricante").value.trim(),
        ano_fundacao: Number(selecionar("#ano-fundacao").value),
        especialidade: selecionar("#especialidade").value,
        descricao: selecionar("#descricao-fabricante").value.trim()
    };
}

function validarFabricante(fabricante) {
    const anoAtual = new Date().getFullYear();

    const especialidadesValidas = [
        "Esportivos",
        "Supercarros",
        "Luxo",
        "Clássicos",
        "SUVs",
        "Diversos"
    ];

    return Boolean(
        fabricante.nome &&
        fabricante.pais &&
        Number.isInteger(fabricante.ano_fundacao) &&
        fabricante.ano_fundacao >= 1800 &&
        fabricante.ano_fundacao <= anoAtual &&
        especialidadesValidas.includes(fabricante.especialidade) &&
        fabricante.descricao
    );
}

async function cadastrarFabricante(evento) {
    evento.preventDefault();

    const dados = obterDadosFabricante();

    if (!validarFabricante(dados)) {
        mostrarMensagem(
            "Preencha os campos corretamente e confira o ano de fundação.",
            "erro"
        );
        return;
    }

    const editando = editandoFabricante !== null;

    const url = editando
        ? `${API_FABRICANTES}/${encodeURIComponent(editandoFabricante)}`
        : API_FABRICANTES;

    try {
        await requisicaoAPI(url, editando ? "PUT" : "POST", dados);

        selecionar("#form-fabricante").reset();
        restaurarFormularioFabricante();

        await atualizarAposOperacao(
            editando
                ? "Fabricante atualizado com sucesso!"
                : "Fabricante cadastrado com sucesso!"
        );
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível salvar o fabricante.", "erro");
    }
}

async function editarFabricante(id) {
    const fabricante = await buscarFabricantePorId(id);

    if (!fabricante) return;

    editandoFabricante = fabricante.id;

    const campos = {
        "#nome-fabricante": fabricante.nome,
        "#pais-fabricante": fabricante.pais,
        "#ano-fundacao": fabricante.ano_fundacao,
        "#especialidade": fabricante.especialidade,
        "#descricao-fabricante": fabricante.descricao
    };

    Object.entries(campos).forEach(([seletor, valor]) => {
        const campo = selecionar(seletor);

        if (campo) {
            campo.value = valor ?? "";
        }
    });

    abrirSecao("concessionaria");
    abrirAba("fabricantes");

    const botao = selecionar("#form-fabricante button[type='submit']");

    if (botao) {
        botao.textContent = "SALVAR ALTERAÇÕES";
    }

    selecionar("#form-fabricante").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function restaurarFormularioFabricante() {
    editandoFabricante = null;

    const botao = selecionar("#form-fabricante button[type='submit']");

    if (botao) {
        botao.textContent = "CADASTRAR FABRICANTE";
    }
}

async function excluirFabricante(id) {
    if (!confirm("Deseja realmente excluir este fabricante?")) return;

    try {
        await requisicaoAPI(
            `${API_FABRICANTES}/${encodeURIComponent(id)}`,
            "DELETE"
        );

        await atualizarAposOperacao("Fabricante excluído com sucesso!");
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível excluir o fabricante.", "erro");
    }
}

// Pesquisa e filtro de veículos.
async function filtrarVeiculos() {
    const campoPesquisa = selecionar("#pesquisa-carro");
    const campoCategoria = selecionar("#filtro-categoria");

    if (!campoPesquisa || !campoCategoria) return;

    const pesquisa = normalizarTexto(campoPesquisa.value);

    const categoria = campoCategoria.value
        ? obterCategoria(campoCategoria.value)
        : "";

    try {
        const resposta = await requisicaoAPI(API_VEICULOS);
        const veiculos = Array.isArray(resposta) ? resposta : [];

        const resultado = veiculos.filter(veiculo => {
            const texto = normalizarTexto(
                `${veiculo.marca} ${veiculo.modelo} ${veiculo.ano}`
            );

            const correspondeTexto = texto.includes(pesquisa);

            const correspondeCategoria =
                !categoria ||
                obterCategoria(veiculo.categoria) === categoria;

            return correspondeTexto && correspondeCategoria;
        });

        renderizarVeiculos(resultado, "#lista-veiculos");

    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível filtrar os veículos.", "erro");
    }
}

function abrirSecao(id, atualizarHistorico = true) {
    const secao = document.getElementById(id);

    if (!secao || !secao.classList.contains("content-section")) {
        return;
    }

    selecionarTodos(".content-section").forEach(item => {
        item.classList.remove("active");
    });

    secao.classList.add("active");

    selecionarTodos(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${id}`
        );
    });

    const nomesSecoes = {
        dashboard: "DASHBOARD",
        colecao: "MINHA COLEÇÃO",
        fabricantes: "FABRICANTES",
        garagem: "MINHA GARAGEM",
        concessionaria: "CONCESSIONÁRIA",
        sobre: "SOBRE"
    };

    const breadcrumb = selecionar("#breadcrumb-atual");

    if (breadcrumb) {
        breadcrumb.textContent = nomesSecoes[id] || id.toUpperCase();
    }

    if (atualizarHistorico && location.hash !== `#${id}`) {
        history.pushState(null, "", `#${id}`);
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function configurarNavegacao() {
    selecionarTodos('a[href^="#"]').forEach(link => {
        link.addEventListener("click", evento => {
            const destino = link.getAttribute("href").substring(1);
            const secao = document.getElementById(destino);

            if (!secao || !secao.classList.contains("content-section")) {
                return;
            }

            evento.preventDefault();
            abrirSecao(destino);
        });
    });

    window.addEventListener("popstate", () => {
        abrirSecao(location.hash.substring(1) || "dashboard", false);
    });

    const inicial = location.hash.substring(1);
    const secaoInicial = inicial ? document.getElementById(inicial) : null;

    abrirSecao(
        secaoInicial && secaoInicial.classList.contains("content-section")
            ? inicial
            : "dashboard",
        false
    );
}

function abrirAba(nome) {
    selecionarTodos(".dealership-tab").forEach(aba => {
        aba.classList.toggle("active", aba.dataset.tab === nome);
    });

    selecionarTodos(".dealership-content").forEach(conteudo => {
        conteudo.classList.toggle(
            "active",
            conteudo.id === `aba-${nome}`
        );
    });
}

function configurarAbas() {
    selecionarTodos(".dealership-tab").forEach(aba => {
        aba.addEventListener("click", () => {
            abrirAba(aba.dataset.tab);
        });
    });
}

// Faz os cards do Dashboard aplicarem o filtro correspondente.
function configurarCategorias() {
    const filtro = selecionar("#filtro-categoria");
    const pesquisa = selecionar("#pesquisa-carro");

    if (!filtro || !pesquisa) return;

    selecionarTodos(".category-card[data-category]").forEach(card => {
        card.addEventListener("click", () => {
            abrirSecao("colecao");

            const categoriaCard = obterCategoria(card.dataset.category);

            const opcao = Array.from(filtro.options).find(option =>
                option.value &&
                obterCategoria(option.value) === categoriaCard
            );

            filtro.value = opcao ? opcao.value : "";
            pesquisa.value = "";

            filtrarVeiculos();
        });
    });
}

function configurarFormularios() {
    const formVeiculo = selecionar("#form-veiculo");
    const formFabricante = selecionar("#form-fabricante");

    if (formVeiculo) {
        formVeiculo.addEventListener("submit", cadastrarVeiculo);
        formVeiculo.addEventListener("reset", restaurarFormularioVeiculo);
    }

    if (formFabricante) {
        formFabricante.addEventListener("submit", cadastrarFabricante);
        formFabricante.addEventListener("reset", restaurarFormularioFabricante);
    }
}

function configurarPesquisa() {
    const campoPesquisa = selecionar("#pesquisa-carro");
    const campoCategoria = selecionar("#filtro-categoria");

    if (campoPesquisa) {
        campoPesquisa.addEventListener("input", filtrarVeiculos);
    }

    if (campoCategoria) {
        campoCategoria.addEventListener("change", filtrarVeiculos);
    }
}

function configurarAcoesCards() {
    const destinos = [
        "#lista-veiculos",
        "#lista-veiculos-concessionaria",
        "#lista-fabricantes",
        "#lista-fabricantes-colecao"
    ];

    destinos.forEach(destino => {
        const elemento = selecionar(destino);

        if (!elemento) return;

        elemento.addEventListener("click", evento => {
            const botao = evento.target.closest("button[data-acao]");

            if (!botao || !elemento.contains(botao)) return;

            const id = botao.dataset.id;

            switch (botao.dataset.acao) {
                case "editar-veiculo":
                    editarVeiculo(id);
                    break;

                case "excluir-veiculo":
                    excluirVeiculo(id);
                    break;

                case "editar-fabricante":
                    editarFabricante(id);
                    break;

                case "excluir-fabricante":
                    excluirFabricante(id);
                    break;
            }
        });
    });
}

async function iniciarSistema() {
    configurarNavegacao();
    configurarAbas();
    configurarCategorias();
    configurarFormularios();
    configurarPesquisa();
    configurarAcoesCards();

    try {
        await atualizarSistema();
    } catch (erro) {
        console.error(erro);
        mostrarMensagem(
            "Não foi possível carregar os dados da API.",
            "erro"
        );
    }
}

document.addEventListener("DOMContentLoaded", iniciarSistema);
