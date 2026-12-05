
const API_BASE = "https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api";
const API_VEICULOS = `${API_BASE}/veiculos`;
const API_FABRICANTES = `${API_BASE}/fabricantes`;

let veiculos = [];
let fabricantes = [];
let editandoVeiculo = null;
let editandoFabricante = null;
let temporizadorMensagem;

// ELEMENTOS E FORMATAÇÃO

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

    return String(valor ?? "").replace(/[&<>"']/g, c => caracteres[c]);
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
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
            padding: "15px 22px",
            borderRadius: "8px",
            color: "#fff",
            fontFamily: "Arial, sans-serif",
            fontSize: "14px",
            maxWidth: "350px",
            boxShadow: "0 4px 15px rgba(0,0,0,.3)"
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
        headers: { "Content-Type": "application/json" }
    };

    if (dados !== null) {
        configuracao.body = JSON.stringify(dados);
    }

    const resposta = await fetch(url, configuracao);

    if (!resposta.ok) {
        throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    if (resposta.status === 204) return null;

    const texto = await resposta.text();
    return texto ? JSON.parse(texto) : null;
}


async function carregarVeiculos() {
    try {
        veiculos = await requisicaoAPI(API_VEICULOS) || [];
        atualizarSistema();
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível carregar os veículos.", "erro");
    }
}

async function carregarFabricantes() {
    try {
        fabricantes = await requisicaoAPI(API_FABRICANTES) || [];
        atualizarSistema();
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível carregar os fabricantes.", "erro");
    }
}

async function buscarVeiculoPorId(id) {
    try {
        return await requisicaoAPI(`${API_VEICULOS}/${encodeURIComponent(id)}`);
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível encontrar esse veículo.", "erro");
        return null;
    }
}

async function buscarFabricantePorId(id) {
    try {
        return await requisicaoAPI(`${API_FABRICANTES}/${encodeURIComponent(id)}`);
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível encontrar esse fabricante.", "erro");
        return null;
    }
}


function atualizarSistema() {
    renderizarVeiculos();
    renderizarFabricantes();
    atualizarDashboard();
    atualizarContagemCategorias();
}

function criarCardVeiculo(v) {
    return `
        <article class="vehicle-card">
            <div class="vehicle-card-content">
                <span class="vehicle-category">${escaparHTML(v.categoria)}</span>
                <h3>${escaparHTML(v.marca)} ${escaparHTML(v.modelo)}</h3>

                <div class="vehicle-info">
                    <p><strong>Ano:</strong> ${escaparHTML(v.ano)}</p>
                    <p><strong>Potência:</strong> ${escaparHTML(v.potencia)} CV</p>
                    <p><strong>Cor:</strong> ${escaparHTML(v.cor)}</p>
                </div>

                <strong>${formatarMoeda(v.preco)}</strong>
            </div>

            <div class="vehicle-card-actions">
                <button type="button" onclick="editarVeiculo('${escaparHTML(v.id)}')">EDITAR</button>
                <button type="button" class="delete-button" onclick="excluirVeiculo('${escaparHTML(v.id)}')">EXCLUIR</button>
            </div>
        </article>
    `;
}

function renderizarVeiculos(lista = veiculos) {
    const html = lista.length
        ? lista.map(criarCardVeiculo).join("")
        : `<div class="empty-state">
            <i class="fa-solid fa-car"></i>
            <h3>NENHUM VEÍCULO ENCONTRADO</h3>
            <p>Cadastre um veículo para começar sua coleção.</p>
        </div>`;

    ["#lista-veiculos", "#lista-veiculos-concessionaria"].forEach(id => {
        const elemento = selecionar(id);
        if (elemento) elemento.innerHTML = html;
    });
}

function criarCardFabricante(f) {
    return `
        <article class="manufacturer-card">
            <h3>${escaparHTML(f.nome)}</h3>
            <p><strong>País:</strong> ${escaparHTML(f.pais)}</p>
            <p><strong>Fundação:</strong> ${escaparHTML(f.ano_fundacao)}</p>
            <p><strong>Especialidade:</strong> ${escaparHTML(f.especialidade)}</p>
            <p>${escaparHTML(f.descricao)}</p>

            <div class="manufacturer-card-actions">
                <button type="button" onclick="editarFabricante('${escaparHTML(f.id)}')">EDITAR</button>
                <button type="button" class="delete-button" onclick="excluirFabricante('${escaparHTML(f.id)}')">EXCLUIR</button>
            </div>
        </article>
    `;
}

function renderizarFabricantes() {
    const html = fabricantes.length
        ? fabricantes.map(criarCardFabricante).join("")
        : `<div class="empty-state">
            <i class="fa-solid fa-industry"></i>
            <h3>NENHUM FABRICANTE CADASTRADO</h3>
            <p>Cadastre uma montadora para exibi-la aqui.</p>
        </div>`;

    [
        "#lista-fabricantes-colecao",
        "#lista-fabricantes",
        "#lista-fabricantes-concessionaria"
    ].forEach(id => {
        const elemento = selecionar(id);
        if (elemento) elemento.innerHTML = html;
    });
}

function atualizarDashboard() {
    const valorTotal = veiculos.reduce((total, v) => total + Number(v.preco || 0), 0);

    const categorias = new Set(
        veiculos.map(v => normalizarTexto(v.categoria))
    );

    const ultimo = veiculos[veiculos.length - 1];

    const dados = {
        "#total-veiculos": veiculos.length,
        "#valor-colecao": formatarMoeda(valorTotal),
        "#total-categorias": categorias.size,
        "#total-fabricantes": fabricantes.length,
        "#ultimo-cadastro": ultimo ? `${ultimo.marca} ${ultimo.modelo}` : "Nenhum"
    };

    Object.entries(dados).forEach(([id, valor]) => {
        const elemento = selecionar(id);
        if (elemento) elemento.textContent = valor;
    });
}

function obterCategoria(categoria) {
    const nome = normalizarTexto(categoria);

    if (nome.includes("esportivo")) return "esportivo";
    if (nome.includes("classico")) return "classico";
    if (nome.includes("supercarro")) return "supercarro";
    if (nome === "suv") return "suv";
    if (nome === "sedan") return "sedan";

    return "outros";
}

function atualizarContagemCategorias() {
    const contagens = {
        esportivo: 0,
        classico: 0,
        supercarro: 0,
        suv: 0,
        sedan: 0,
        outros: 0
    };

    veiculos.forEach(v => contagens[obterCategoria(v.categoria)]++);

    Object.entries(contagens).forEach(([categoria, quantidade]) => {
        const elemento = selecionar(`#contagem-${categoria}`);
        if (elemento) elemento.textContent = quantidade;
    });
}


function obterDadosVeiculo() {
    return {
        marca: selecionar("#marca")?.value.trim() || "",
        modelo: selecionar("#modelo")?.value.trim() || "",
        ano: Number(selecionar("#ano")?.value || 0),
        preco: Number(selecionar("#preco")?.value || 0),
        potencia: Number(selecionar("#potencia")?.value || 0),
        categoria: selecionar("#categoria")?.value || "",
        cor: selecionar("#cor")?.value.trim() || ""
    };
}

function validarVeiculo(v) {
    const anoAtual = new Date().getFullYear();

    return v.marca && v.modelo &&
        Number.isInteger(v.ano) && v.ano >= 1886 && v.ano <= anoAtual + 1 &&
        Number.isFinite(v.preco) && v.preco > 0 &&
        Number.isFinite(v.potencia) && v.potencia > 0 &&
        v.categoria && v.cor;
}

async function cadastrarVeiculo(evento) {
    evento.preventDefault();

    const dados = obterDadosVeiculo();

    if (!validarVeiculo(dados)) {
        mostrarMensagem("Verifique os campos e os valores informados.", "erro");
        return;
    }

    try {
        const editando = editandoVeiculo !== null;
        const url = editando
            ? `${API_VEICULOS}/${encodeURIComponent(editandoVeiculo)}`
            : API_VEICULOS;

        await requisicaoAPI(url, editando ? "PUT" : "POST", dados);

        selecionar("#form-veiculo").reset();
        restaurarFormularioVeiculo();
        await carregarVeiculos();

        mostrarMensagem(editando ? "Veículo atualizado com sucesso!" : "Veículo cadastrado com sucesso!");
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível salvar o veículo.", "erro");
    }
}

async function editarVeiculo(id) {
    const v = await buscarVeiculoPorId(id);
    if (!v) return;

    editandoVeiculo = v.id;

    const campos = {
        "#marca": v.marca,
        "#modelo": v.modelo,
        "#ano": v.ano,
        "#preco": v.preco,
        "#potencia": v.potencia,
        "#categoria": v.categoria,
        "#cor": v.cor
    };

    Object.entries(campos).forEach(([id, valor]) => {
        selecionar(id).value = valor || "";
    });

    abrirSecao("concessionaria");
    abrirAba("veiculos");

    const botao = selecionar("#form-veiculo button[type='submit']");
    if (botao) botao.textContent = "SALVAR ALTERAÇÕES";

    selecionar("#form-veiculo").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function restaurarFormularioVeiculo() {
    editandoVeiculo = null;

    const botao = selecionar("#form-veiculo button[type='submit']");
    if (botao) botao.textContent = "CADASTRAR VEÍCULO";
}

async function excluirVeiculo(id) {
    if (!confirm("Deseja realmente excluir este veículo?")) return;

    try {
        await requisicaoAPI(`${API_VEICULOS}/${encodeURIComponent(id)}`, "DELETE");
        await carregarVeiculos();
        mostrarMensagem("Veículo excluído com sucesso!");
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível excluir o veículo.", "erro");
    }
}



function obterDadosFabricante() {
    return {
        nome: selecionar("#nome-fabricante")?.value.trim() || "",
        pais: selecionar("#pais-fabricante")?.value.trim() || "",
        ano_fundacao: Number(selecionar("#ano-fundacao")?.value || 0),
        especialidade: selecionar("#especialidade")?.value.trim() || "",
        descricao: selecionar("#descricao-fabricante")?.value.trim() || ""
    };
}

function validarFabricante(f) {
    const anoAtual = new Date().getFullYear();

    return f.nome && f.pais &&
        Number.isInteger(f.ano_fundacao) &&
        f.ano_fundacao >= 1800 && f.ano_fundacao <= anoAtual &&
        f.especialidade && f.descricao;
}

async function cadastrarFabricante(evento) {
    evento.preventDefault();

    const dados = obterDadosFabricante();

    if (!validarFabricante(dados)) {
        mostrarMensagem("Verifique os campos e o ano de fundação.", "erro");
        return;
    }

    try {
        const editando = editandoFabricante !== null;
        const url = editando
            ? `${API_FABRICANTES}/${encodeURIComponent(editandoFabricante)}`
            : API_FABRICANTES;

        await requisicaoAPI(url, editando ? "PUT" : "POST", dados);

        selecionar("#form-fabricante").reset();
        restaurarFormularioFabricante();
        await carregarFabricantes();

        mostrarMensagem(editando ? "Fabricante atualizado com sucesso!" : "Fabricante cadastrado com sucesso!");
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível salvar o fabricante.", "erro");
    }
}

async function editarFabricante(id) {
    const f = await buscarFabricantePorId(id);
    if (!f) return;

    editandoFabricante = f.id;

    const campos = {
        "#nome-fabricante": f.nome,
        "#pais-fabricante": f.pais,
        "#ano-fundacao": f.ano_fundacao,
        "#especialidade": f.especialidade,
        "#descricao-fabricante": f.descricao
    };

    Object.entries(campos).forEach(([id, valor]) => {
        selecionar(id).value = valor || "";
    });

    abrirSecao("concessionaria");
    abrirAba("fabricantes");

    const botao = selecionar("#form-fabricante button[type='submit']");
    if (botao) botao.textContent = "SALVAR ALTERAÇÕES";

    selecionar("#form-fabricante").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function restaurarFormularioFabricante() {
    editandoFabricante = null;

    const botao = selecionar("#form-fabricante button[type='submit']");
    if (botao) botao.textContent = "CADASTRAR FABRICANTE";
}

async function excluirFabricante(id) {
    if (!confirm("Deseja realmente excluir este fabricante?")) return;

    try {
        await requisicaoAPI(`${API_FABRICANTES}/${encodeURIComponent(id)}`, "DELETE");
        await carregarFabricantes();
        mostrarMensagem("Fabricante excluído com sucesso!");
    } catch (erro) {
        console.error(erro);
        mostrarMensagem("Não foi possível excluir o fabricante.", "erro");
    }
}



function filtrarVeiculos() {
    const pesquisa = normalizarTexto(selecionar("#pesquisa-carro")?.value || "");
    const categoria = normalizarTexto(selecionar("#filtro-categoria")?.value || "");

    const resultado = veiculos.filter(v => {
        const texto = normalizarTexto(`${v.marca} ${v.modelo} ${v.ano} ${v.categoria}`);
        const correspondeTexto = texto.includes(pesquisa);
        const correspondeCategoria = !categoria || categoria === "todas" ||
            normalizarTexto(v.categoria) === categoria;

        return correspondeTexto && correspondeCategoria;
    });

    renderizarVeiculos(resultado);
}

function abrirSecao(id) {
    const secao = selecionar(`#${id}`);
    if (!secao) return;

    selecionarTodos(".content-section").forEach(item => {
        item.classList.remove("active");
    });

    secao.classList.add("active");

    selecionarTodos(".nav-link").forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
    });

    const breadcrumb = selecionar("#breadcrumb-atual");
    if (breadcrumb) breadcrumb.textContent = id.toUpperCase();

    history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function configurarNavegacao() {
    selecionarTodos(".nav-link").forEach(link => {
        link.addEventListener("click", evento => {
            const destino = link.getAttribute("href");
            if (!destino?.startsWith("#") || !selecionar(destino)) return;

            evento.preventDefault();
            abrirSecao(destino.substring(1));
        });
    });

    window.addEventListener("popstate", () => {
        abrirSecao(location.hash.substring(1) || "dashboard");
    });

    abrirSecao(location.hash.substring(1) || "dashboard");
}

function abrirAba(nome) {
    selecionarTodos(".dealership-tab").forEach(aba => {
        aba.classList.toggle("active", aba.dataset.tab === nome);
    });

    selecionarTodos(".dealership-content").forEach(conteudo => {
        conteudo.classList.toggle("active", conteudo.id === `aba-${nome}`);
    });
}

function configurarAbas() {
    selecionarTodos(".dealership-tab").forEach(aba => {
        aba.addEventListener("click", () => abrirAba(aba.dataset.tab));
    });
}

function configurarCategorias() {
    selecionarTodos("[data-category]").forEach(card => {
        card.addEventListener("click", () => {
            abrirSecao("colecao");

            const filtro = selecionar("#filtro-categoria");
            if (filtro) filtro.value = card.dataset.category;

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
    selecionar("#pesquisa-carro")?.addEventListener("input", filtrarVeiculos);
    selecionar("#filtro-categoria")?.addEventListener("change", filtrarVeiculos);
}



async function iniciarSistema() {
    configurarNavegacao();
    configurarAbas();
    configurarCategorias();
    configurarFormularios();
    configurarPesquisa();

    await Promise.all([
        carregarVeiculos(),
        carregarFabricantes()
    ]);
}

document.addEventListener("DOMContentLoaded", iniciarSistema);
