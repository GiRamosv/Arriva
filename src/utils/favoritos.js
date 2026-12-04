import { useCallback, useState } from "react";

// Favoritos guardados no navegador: restaurantes e produtos (ids).
const CHAVES = { lojas: "arriva-favoritos", produtos: "arriva-favoritos-produtos" };

function ler(tipo) {
    try { return JSON.parse(localStorage.getItem(CHAVES[tipo])) || []; } catch { return []; }
}

export function useFavoritos() {
    const [lojas, setLojas] = useState(() => ler("lojas"));
    const [produtos, setProdutos] = useState(() => ler("produtos"));

    const alternar = useCallback((tipo, id) => {
        const set = tipo === "lojas" ? setLojas : setProdutos;
        set((atuais) => {
            const novos = atuais.includes(id) ? atuais.filter((x) => x !== id) : [...atuais, id];
            try { localStorage.setItem(CHAVES[tipo], JSON.stringify(novos)); } catch { /* ignora */ }
            return novos;
        });
    }, []);

    return { lojas, produtos, alternar };
}
