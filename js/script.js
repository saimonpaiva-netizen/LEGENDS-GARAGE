
/* =========================================
   LEGENDS GARAGE
   SISTEMA DE GERENCIAMENTO DE VEÍCULOS
   E FABRICANTES
========================================= */

/* =========================================
   1. CONFIGURAÇÃO DAS APIs
========================================= */

const API_BASE = "https://6b0624cb57fa1297bb557b9e.mockapi.io/Legends-garage-api";

const API_VEICULOS = `${API_BASE}/veiculos`;
const API_FABRICANTES = `${API_BASE}/fabricantes`;

/* =========================================
   2. ELEMENTOS E DADOS DO SISTEMA
========================================= */

let veiculos = [];
let fabricantes = [];

let editandoVeiculo = null;
let editandoFabricante = null;

/* =========================================
   3. FUNÇÕES AUXILIARES
========================================= */

function selecionar(seletor) {
    return document.querySelector(seletor);
}

function selecionarTodos(seletor) {
    return document.querySelectorAll(seletor);
}

function normalizarTexto(texto) {
    return String(texto ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

function escaparHTML(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caractere => {
        const caracteres = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return caracteres[caractere];
    });
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function mostrarMensagem(mensagem) {
    alert(mensagem);
}

/* =========================================
   4. COMUNICAÇÃO COM A API
========================================= */

async function requisicaoAPI(url, metodo = "GET", dados = null) {
    const configuracao = {
        method: metodo,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (dados !== null) {
        configuracao.body = JSON.stringify(dados);
    }

    const resposta = await fetch(url, configuracao);

    if (!resposta.ok) {
        throw new Error(`Erro HTTP: ${resposta.status}`);
    }

    if (resposta.status === 204) {
        return null;
    }

    const texto = await resposta.text();

    return texto ? JSON.parse(texto) : null;
}

/* =========================================
   5. CARREGAR OS DADOS DAS APIs
========================================= */

async function carregarVeiculos() {
    try {
        const dados = await requisicaoAPI(API_VEICULOS);

        veiculos = Array.isArray(dados) ? dados : [];

        atualizarSistema();
    } catch (erro) {
        console.error("Erro ao carregar veículos:", erro);
        mostrarMensagem("Não foi possível carregar os veículos.");
    }
}

async function carregarFabricantes() {
    try {
        const dados = await requisicaoAPI(API_FABRICANTES);

        fabricantes = Array.isArray(dados) ? dados : [];

        atualizarSistema();
    } catch (erro) {
        console.error("Erro ao carregar fabricantes:", erro);
        mostrarMensagem("Não foi possível carregar os fabricantes.");
    }
}

/* =========================================
   6. ATUALIZAR TODA A INTERFACE
========================================= */

function atualizarSistema() {
    renderizarVeiculos();
    renderizarFabricantes();
    atualizarDashboard();
    atualizarContagemCategorias();
}

/* =========================================
   7. RENDERIZAR VEÍCULOS
========================================= */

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

                <div class="vehicle-info">
                    <p><strong>Ano:</strong> ${escaparHTML(veiculo.ano)}</p>
                    <p><strong>Potência:</strong> ${escaparHTML(veiculo.potencia)} CV</p>
                    <p><strong>Cor:</strong> ${escaparHTML(veiculo.cor)}</p>
                </div>

                <strong>
                    ${formatarMoeda(veiculo.preco)}
                </strong>

            </div>

            <div class="vehicle-card-actions">

                <button type="button" onclick="editarVeiculo('${veiculo.id}')">
                    EDITAR
                </button>

                <button
                    type="button"
                    class="delete-button"
                    onclick="excluirVeiculo('${veiculo.id}')">
                    EXCLUIR
                </button>

            </div>
        </article>
    `;
}

function renderizarVeiculos(lista = veiculos) {
    const listaColecao = selecionar("#lista-veiculos");
    const listaConcessionaria = selecionar("#lista-veiculos-concessionaria");

    const html = lista.length
        ? lista.map(criarCardVeiculo).join("")
        : `
            <div class="empty-state">
                <i class="fa-solid fa-car"></i>
                <h3>NENHUM VEÍCULO ENCONTRADO</h3>
                <p>Cadastre um veículo para começar sua coleção.</p>
            </div>
        `;

    if (listaColecao) {
        listaColecao.innerHTML = html;
    }

    if (listaConcessionaria) {
        listaConcessionaria.innerHTML = html;
    }
}

/* =========================================
   8. RENDERIZAR FABRICANTES
========================================= */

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

            <p>
                ${escaparHTML(fabricante.descricao)}
            </p>

            <div class="manufacturer-card-actions">

                <button
                    type="button"
                    onclick="editarFabricante('${fabricante.id}')">
                    EDITAR
                </button>

                <button
                    type="button"
                    class="delete-button"
                    onclick="excluirFabricante('${fabricante.id}')">
                    EXCLUIR
                </button>

            </div>

        </article>
    `;
}

function renderizarFabricantes() {
    const listas = [
        "#lista-fabricantes-colecao",
        "#lista-fabricantes",
        "#lista-fabricantes-concessionaria"
    ];

    const html = fabricantes.length
        ? fabricantes.map(criarCardFabricante).join("")
        : `
            <div class="empty-state">
                <i class="fa-solid fa-industry"></i>
                <h3>NENHUM FABRICANTE CADASTRADO</h3>
                <p>Cadastre uma montadora para exibi-la aqui.</p>
            </div>
        `;

    listas.forEach(id => {
        const elemento = selecionar(id);

        if (elemento) {
            elemento.innerHTML = html;
        }
    });
}

/* =========================================
   9. DASHBOARD
========================================= */

function atualizarDashboard() {
    const totalVeiculos = selecionar("#total-veiculos");
    const valorColecao = selecionar("#valor-colecao");
    const totalCategorias = selecionar("#total-categorias");
    const totalFabricantes = selecionar("#total-fabricantes");
    const ultimoCadastro = selecionar("#ultimo-cadastro");

    if (totalVeiculos) {
        totalVeiculos.textContent = veiculos.length;
    }

    const valorTotal = veiculos.reduce((total, veiculo) => {
        return total + Number(veiculo.preco || 0);
    }, 0);

    if (valorColecao) {
        valorColecao.textContent = formatarMoeda(valorTotal);
    }

    const categorias = new Set(
        veiculos.map(veiculo => normalizarTexto(veiculo.categoria))
    );

    if (totalCategorias) {
        totalCategorias.textContent = categorias.size;
    }

    if (totalFabricantes) {
        totalFabricantes.textContent = fabricantes.length;
    }

    if (ultimoCadastro) {
        ultimoCadastro.textContent = veiculos.length
            ? `${veiculos[veiculos.length - 1].marca} ${veiculos[veiculos.length - 1].modelo}`
            : "Nenhum";
    }
}

/* =========================================
   10. CONTAGEM DA GARAGEM
========================================= */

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

    veiculos.forEach(veiculo => {
        const categoria = obterCategoria(veiculo.categoria);
        contagens[categoria]++;
    });

    Object.entries(contagens).forEach(([categoria, quantidade]) => {
        const elemento = selecionar(`#contagem-${categoria}`);

        if (elemento) {
            elemento.textContent = quantidade;
        }
    });
}

/* =========================================
   11. CADASTRAR VEÍCULO - POST
========================================= */

function obterDadosVeiculo() {
    return {
        marca: selecionar("#marca")?.value.trim() || "",
        modelo: selecionar("#modelo")?.value.trim() || "",
        ano: selecionar("#ano")?.value.trim() || "",
        preco: Number(selecionar("#preco")?.value || 0),
        potencia: selecionar("#potencia")?.value.trim() || "",
        categoria: selecionar("#categoria")?.value || "",
        cor: selecionar("#cor")?.value.trim() || ""
    };
}

function validarVeiculo(dados) {
    return (
        dados.marca &&
        dados.modelo &&
        dados.ano &&
        dados.preco > 0 &&
        dados.potencia &&
        dados.categoria &&
        dados.cor
    );
}

async function cadastrarVeiculo(evento) {
    evento.preventDefault();

    const dados = obterDadosVeiculo();

    if (!validarVeiculo(dados)) {
        mostrarMensagem("Preencha todos os campos corretamente.");
        return;
    }

    try {
        if (editandoVeiculo !== null) {
            await requisicaoAPI(
                `${API_VEICULOS}/${editandoVeiculo}`,
                "PUT",
                dados
            );

            editandoVeiculo = null;
            mostrarMensagem("Veículo atualizado com sucesso!");
        } else {
            await requisicaoAPI(API_VEICULOS, "POST", dados);

            mostrarMensagem("Veículo cadastrado com sucesso!");
        }

        selecionar("#form-veiculo").reset();

        await carregarVeiculos();

        restaurarFormularioVeiculo();
    } catch (erro) {
        console.error("Erro ao salvar veículo:", erro);
        mostrarMensagem("Não foi possível salvar o veículo.");
    }
}

/* =========================================
   12. EDITAR VEÍCULO
========================================= */

function editarVeiculo(id) {
    const veiculo = veiculos.find(item => String(item.id) === String(id));

    if (!veiculo) {
        mostrarMensagem("Veículo não encontrado.");
        return;
    }

    editandoVeiculo = veiculo.id;

    selecionar("#marca").value = veiculo.marca || "";
    selecionar("#modelo").value = veiculo.modelo || "";
    selecionar("#ano").value = veiculo.ano || "";
    selecionar("#preco").value = veiculo.preco || "";
    selecionar("#potencia").value = veiculo.potencia || "";
    selecionar("#categoria").value = veiculo.categoria || "";
    selecionar("#cor").value = veiculo.cor || "";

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

/* =========================================
   13. EXCLUIR VEÍCULO - DELETE
========================================= */

async function excluirVeiculo(id) {
    const confirmar = confirm("Deseja realmente excluir este veículo?");

    if (!confirmar) return;

    try {
        await requisicaoAPI(`${API_VEICULOS}/${id}`, "DELETE");

        await carregarVeiculos();

        mostrarMensagem("Veículo excluído com sucesso!");
    } catch (erro) {
        console.error("Erro ao excluir veículo:", erro);
        mostrarMensagem("Não foi possível excluir o veículo.");
    }
}

/* =========================================
   14. CADASTRAR FABRICANTE - POST
========================================= */

function obterDadosFabricante() {
    return {
        nome: selecionar("#nome-fabricante")?.value.trim() || "",
        pais: selecionar("#pais-fabricante")?.value.trim() || "",
        ano_fundacao: selecionar("#ano-fundacao")?.value.trim() || "",
        especialidade: selecionar("#especialidade")?.value.trim() || "",
        descricao: selecionar("#descricao-fabricante")?.value.trim() || ""
    };
}

function validarFabricante(dados) {
    return (
        dados.nome &&
        dados.pais &&
        dados.ano_fundacao &&
        dados.especialidade &&
        dados.descricao
    );
}

async function cadastrarFabricante(evento) {
    evento.preventDefault();

    const dados = obterDadosFabricante();

    if (!validarFabricante(dados)) {
        mostrarMensagem("Preencha todos os campos do fabricante.");
        return;
    }

    try {
        if (editandoFabricante !== null) {
            await requisicaoAPI(
                `${API_FABRICANTES}/${editandoFabricante}`,
                "PUT",
                dados
            );

            editandoFabricante = null;
            mostrarMensagem("Fabricante atualizado com sucesso!");
        } else {
            await requisicaoAPI(API_FABRICANTES, "POST", dados);

            mostrarMensagem("Fabricante cadastrado com sucesso!");
        }

        selecionar("#form-fabricante").reset();

        await carregarFabricantes();

        restaurarFormularioFabricante();
    } catch (erro) {
        console.error("Erro ao salvar fabricante:", erro);
        mostrarMensagem("Não foi possível salvar o fabricante.");
    }
}

/* =========================================
   15. EDITAR FABRICANTE
========================================= */

function editarFabricante(id) {
    const fabricante = fabricantes.find(
        item => String(item.id) === String(id)
    );

    if (!fabricante) {
        mostrarMensagem("Fabricante não encontrado.");
        return;
    }

    editandoFabricante = fabricante.id;

    selecionar("#nome-fabricante").value = fabricante.nome || "";
    selecionar("#pais-fabricante").value = fabricante.pais || "";
    selecionar("#ano-fundacao").value = fabricante.ano_fundacao || "";
    selecionar("#especialidade").value = fabricante.especialidade || "";
    selecionar("#descricao-fabricante").value = fabricante.descricao || "";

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

/* =========================================
   16. EXCLUIR FABRICANTE - DELETE
========================================= */

async function excluirFabricante(id) {
    const confirmar = confirm("Deseja realmente excluir este fabricante?");

    if (!confirmar) return;

    try {
        await requisicaoAPI(`${API_FABRICANTES}/${id}`, "DELETE");

        await carregarFabricantes();

        mostrarMensagem("Fabricante excluído com sucesso!");
    } catch (erro) {
        console.error("Erro ao excluir fabricante:", erro);
        mostrarMensagem("Não foi possível excluir o fabricante.");
    }
}

/* =========================================
   17. PESQUISA E FILTRO DE VEÍCULOS
========================================= */

function filtrarVeiculos() {
    const campoPesquisa = selecionar("#pesquisa-carro");
    const campoCategoria = selecionar("#filtro-categoria");

    const pesquisa = normalizarTexto(campoPesquisa?.value || "");
    const categoriaSelecionada = normalizarTexto(
        campoCategoria?.value || ""
    );

    const resultado = veiculos.filter(veiculo => {
        const textoVeiculo = normalizarTexto(
            `${veiculo.marca} ${veiculo.modelo} ${veiculo.ano} ${veiculo.categoria}`
        );

        const correspondePesquisa = textoVeiculo.includes(pesquisa);

        const correspondeCategoria =
            !categoriaSelecionada ||
            categoriaSelecionada === "todas" ||
            normalizarTexto(veiculo.categoria) === categoriaSelecionada;

        return correspondePesquisa && correspondeCategoria;
    });

    renderizarVeiculos(resultado);
}

/* =========================================
   18. NAVEGAÇÃO ENTRE SEÇÕES
========================================= */

function abrirSecao(id) {
    const secao = selecionar(`#${id}`);

    if (!secao) return;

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

    const breadcrumb = selecionar("#breadcrumb-atual");

    if (breadcrumb) {
        breadcrumb.textContent = id.toUpperCase();
    }

    history.replaceState(null, "", `#${id}`);

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function configurarNavegacao() {
    selecionarTodos(".nav-link").forEach(link => {
        link.addEventListener("click", evento => {
            const destino = link.getAttribute("href");

            if (!destino || !destino.startsWith("#")) return;

            const id = destino.substring(1);

            if (!selecionar(`#${id}`)) return;

            evento.preventDefault();
            abrirSecao(id);
        });
    });

    window.addEventListener("popstate", () => {
        const id = location.hash.substring(1);

        if (id && selecionar(`#${id}`)) {
            abrirSecao(id);
        } else {
            abrirSecao("dashboard");
        }
    });

    const secaoInicial = location.hash.substring(1);

    if (secaoInicial && selecionar(`#${secaoInicial}`)) {
        abrirSecao(secaoInicial);
    } else {
        abrirSecao("dashboard");
    }
}

/* =========================================
   19. ABAS DA CONCESSIONÁRIA
========================================= */

function abrirAba(nome) {
    selecionarTodos(".dealership-tab").forEach(aba => {
        aba.classList.toggle(
            "active",
            aba.dataset.tab === nome
        );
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

/* =========================================
   20. CLIQUE NAS CATEGORIAS DA GARAGEM
========================================= */

function configurarCategorias() {
    selecionarTodos("[data-category]").forEach(card => {
        card.addEventListener("click", () => {
            const categoria = card.dataset.category;

            abrirSecao("colecao");

            const filtro = selecionar("#filtro-categoria");

            if (filtro) {
                filtro.value = categoria;
            }

            filtrarVeiculos();
        });
    });
}

/* =========================================
   21. CONFIGURAR FORMULÁRIOS
========================================= */

function configurarFormularios() {
    const formularioVeiculo = selecionar("#form-veiculo");
    const formularioFabricante = selecionar("#form-fabricante");

    if (formularioVeiculo) {
        formularioVeiculo.addEventListener("submit", cadastrarVeiculo);

        formularioVeiculo.addEventListener("reset", () => {
            restaurarFormularioVeiculo();
        });
    }

    if (formularioFabricante) {
        formularioFabricante.addEventListener("submit", cadastrarFabricante);

        formularioFabricante.addEventListener("reset", () => {
            restaurarFormularioFabricante();
        });
    }
}

/* =========================================
   22. CONFIGURAR PESQUISA
========================================= */

function configurarPesquisa() {
    const pesquisa = selecionar("#pesquisa-carro");
    const filtro = selecionar("#filtro-categoria");

    if (pesquisa) {
        pesquisa.addEventListener("input", filtrarVeiculos);
    }

    if (filtro) {
        filtro.addEventListener("change", filtrarVeiculos);
    }
}

/* =========================================
   23. INICIALIZAÇÃO DO SISTEMA
========================================= */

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
