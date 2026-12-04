import { createContext, useContext, useEffect, useState } from "react";

// Contexto compartilhado do carrinho.
// O carrinho pertence a UMA loja por vez (como nos apps de delivery).
const CartContext = createContext(null);

const CHAVE = "arriva-carrinho";
const VAZIO = { loja: null, itens: [] };

function carregar() {
    try {
        const salvo = JSON.parse(localStorage.getItem(CHAVE));
        // Formato antigo era um array de itens
        if (Array.isArray(salvo)) return { loja: null, itens: salvo };
        return salvo && Array.isArray(salvo.itens) ? salvo : VAZIO;
    } catch {
        return VAZIO;
    }
}

// Cria uma chave única: o mesmo produto com opções diferentes são itens diferentes
function criarChave(produto, opcao, adicionais, observacao = "") {
    const nomesAdicionais = adicionais.map((a) => a.nome).sort().join(",");
    return `${produto.id}|${opcao ? opcao.nome : ""}|${nomesAdicionais}|${observacao.trim()}`;
}

// Devolve um novo carrinho com o produto adicionado
function juntar(anterior, produto, loja, { opcao = null, adicionais = [], quantidade = 1, observacao = "" }) {
    const base = opcao ? Number(opcao.preco) : Number(produto.preco);
    const extras = adicionais.reduce((soma, a) => soma + Number(a.preco), 0);
    const chave = criarChave(produto, opcao, adicionais, observacao);
    const existente = anterior.itens.find((i) => i.id === chave);

    const itens = existente
        ? anterior.itens.map((i) =>
              i.id === chave ? { ...i, quantidade: i.quantidade + quantidade } : i
          )
        : [
              ...anterior.itens,
              {
                  id: chave,
                  produtoId: produto.id,
                  nome: produto.nome,
                  descricao: produto.descricao,
                  preco: base + extras, // preço unitário já com opção e adicionais
                  opcao: opcao ? opcao.nome : null,
                  adicionais: adicionais.map((a) => a.nome),
                  observacao: observacao.trim(),
                  quantidade
              }
          ];

    return { loja, itens };
}

export function CartProvider({ children }) {
    const [carrinho, setCarrinho] = useState(carregar);

    useEffect(() => {
        localStorage.setItem(CHAVE, JSON.stringify(carrinho));
    }, [carrinho]);

    // Adiciona um produto. Retorna { ok: false, motivo: "outra-loja" }
    // quando o carrinho já tem itens de outra loja.
    function addItem(produto, opcoes = {}) {
        const lojaAtual = opcoes.loja || { id: produto.lojaId };

        if (carrinho.loja && carrinho.itens.length > 0 && carrinho.loja.id !== lojaAtual.id) {
            return { ok: false, motivo: "outra-loja" };
        }

        setCarrinho((anterior) => juntar(anterior, produto, lojaAtual, opcoes));
        return { ok: true };
    }

    // Esvazia o carrinho e começa de novo com a nova loja
    function substituirCarrinho(produto, opcoes = {}) {
        const lojaAtual = opcoes.loja || { id: produto.lojaId };
        setCarrinho(juntar(VAZIO, produto, lojaAtual, opcoes));
    }

    function removeItem(id) {
        setCarrinho((anterior) => {
            const itens = anterior.itens.filter((i) => i.id !== id);
            return { loja: itens.length ? anterior.loja : null, itens };
        });
    }

    function updateQuantity(id, quantidade) {
        if (quantidade <= 0) return removeItem(id);

        setCarrinho((anterior) => ({
            ...anterior,
            itens: anterior.itens.map((i) => (i.id === id ? { ...i, quantidade } : i))
        }));
    }

    function clearCart() {
        setCarrinho(VAZIO);
    }

    const cartItems = carrinho.itens;
    const subtotal = cartItems.reduce((t, i) => t + i.preco * i.quantidade, 0);
    const itemCount = cartItems.reduce((t, i) => t + i.quantidade, 0);

    return (
        <CartContext.Provider
            value={{
                cartItems,
                loja: carrinho.loja,
                addItem,
                substituirCarrinho,
                removeItem,
                updateQuantity,
                clearCart,
                subtotal,
                itemCount
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error("useCart precisa ser utilizado dentro de CartProvider.");
    }

    return context;
}
