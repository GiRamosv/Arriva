import { useState } from "react";
import { useCart } from "../context/CartContext";

// Adiciona ao carrinho e, se o carrinho for de outra loja,
// mostra um aviso perguntando se o usuário quer trocar.
// Uso: const { adicionar, aviso } = useAdicionar();  ...  {aviso}
export function useAdicionar() {
    const { addItem, substituirCarrinho, loja: lojaDoCarrinho } = useCart();
    const [pendente, setPendente] = useState(null);

    function adicionar(produto, opcoes) {
        const resultado = addItem(produto, opcoes);
        if (!resultado.ok) setPendente({ produto, opcoes });
        return resultado.ok;
    }

    const aviso = pendente && (
        <div className="modal-fundo" role="dialog" aria-modal="true">
            <div className="modal-produto">
                <h2>Começar um novo carrinho?</h2>
                <p>
                    Seu carrinho tem itens de{" "}
                    <strong>{lojaDoCarrinho?.nome || "outra loja"}</strong>. Para adicionar este
                    item, o carrinho atual será esvaziado.
                </p>
                <div className="modal-rodape">
                    <button className="pg-botao secundario" onClick={() => setPendente(null)}>
                        Manter carrinho
                    </button>
                    <button
                        className="pg-botao"
                        onClick={() => {
                            substituirCarrinho(pendente.produto, pendente.opcoes);
                            setPendente(null);
                        }}
                    >
                        Esvaziar e adicionar
                    </button>
                </div>
            </div>
        </div>
    );

    return { adicionar, aviso };
}
