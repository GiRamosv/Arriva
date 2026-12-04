import { useEffect, useState } from "react";

// Hook simples para carregar dados da API.
// Uso: const { dados, carregando, erro } = useApi(() => api.temas(), []);
export function useApi(funcao, dependencias = []) {
    const [estado, setEstado] = useState({
        dados: null,
        carregando: true,
        erro: ""
    });

    useEffect(() => {
        let ativo = true;
        setEstado((anterior) => ({ ...anterior, carregando: true, erro: "" }));

        funcao()
            .then((dados) => ativo && setEstado({ dados, carregando: false, erro: "" }))
            .catch((e) =>
                ativo && setEstado({ dados: null, carregando: false, erro: e.message })
            );

        return () => {
            ativo = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, dependencias);

    return estado;
}
