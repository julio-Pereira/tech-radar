package course

import (
	"strings"
	"testing"
)

// Fase 1.9, §4.2: the nature of a state, and the rules that encode the
// lesson. One valid and one invalid case per rule.

func pixEstados(estados string) string {
	return `id: fixture
tipo: estados
titulo: "Um destino só, liquidado ou revertido"
descricao: "` + descricaoOK + `"
estados:
` + estados + `inicial: enviado
finais: [liquidado, revertido]
transicoes:
  - { de: enviado, para: verificacao, evento: "timeout" }
  - { de: verificacao, para: liquidado, evento: "consulta: liquidou" }
  - { de: verificacao, para: revertido, evento: "D+1: não liquidou" }
`
}

const pixValido = `  - { id: enviado, rotulo: "ENVIADO_AO_SPI", col: 0, row: 0, natureza: externo }
  - { id: verificacao, rotulo: "EM_VERIFICACAO", col: 1, row: 0, natureza: indeterminado }
  - { id: liquidado, rotulo: "LIQUIDADO", col: 2, row: 0, natureza: sucesso }
  - { id: revertido, rotulo: "REVERTIDO", col: 1, row: 1, natureza: falha }
`

func TestNaturezaValidaEGlifo(t *testing.T) {
	d := mustParse(t, pixEstados(pixValido), nil)
	got := map[string]string{}
	for _, n := range d.Nos {
		got[n.ID] = n.Natureza + "/" + n.Icone
	}
	want := map[string]string{
		"enviado": "externo/est-enviar", "verificacao": "indeterminado/est-ampulheta",
		"liquidado": "sucesso/est-confirmado", "revertido": "falha/est-desfeito",
	}
	for id, w := range want {
		if got[id] != w {
			t.Errorf("%s: %q, want %q", id, got[id], w)
		}
	}
	// neutro has no glyph; no natureza leaves the node as before.
	n := mustParse(t, pixEstados(strings.Replace(pixValido, "natureza: externo", "natureza: neutro", 1)), nil)
	if n.Nos[0].Icone != "" || n.Nos[0].Natureza != "neutro" {
		t.Fatalf("neutro: %+v", n.Nos[0])
	}
	sem := mustParse(t, pixEstados(strings.Replace(pixValido, ", natureza: externo", "", 1)), nil)
	if sem.Nos[0].Icone != "" || sem.Nos[0].Natureza != "" {
		t.Fatalf("without natureza: %+v", sem.Nos[0])
	}
}

func TestNaturezaRegras(t *testing.T) {
	cases := []struct{ name, src, want string }{
		{"fora do catálogo", pixEstados(strings.Replace(pixValido, "natureza: externo", "natureza: pendente", 1)), `natureza "pendente" fora do catálogo`},
		{"indeterminado final", strings.Replace(pixEstados(pixValido), "finais: [liquidado, revertido]", "finais: [liquidado, revertido, verificacao]", 1), `"verificacao": indeterminado nunca é final`},
		{"indeterminado sem saída", strings.Replace(strings.Replace(pixEstados(pixValido),
			"  - { de: verificacao, para: liquidado, evento: \"consulta: liquidou\" }\n", "", 1),
			"  - { de: verificacao, para: revertido, evento: \"D+1: não liquidou\" }\n", "", 1), `"verificacao": indeterminado sem caminho até um estado final`},
		{"final com outra natureza", pixEstados(strings.Replace(pixValido, "natureza: sucesso", "natureza: externo", 1)), `"liquidado": um estado final tem natureza sucesso ou falha, não "externo"`},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) { mustFail(t, c.src, c.want, nil) })
	}
	// An indeterminate state that reaches a final through another state is fine.
	indireto := strings.Replace(pixEstados(pixValido+"  - { id: consulta, rotulo: \"CONSULTANDO\", col: 2, row: 1, natureza: externo }\n"),
		"  - { de: verificacao, para: liquidado, evento: \"consulta: liquidou\" }\n", "  - { de: verificacao, para: consulta, evento: \"consulta\" }\n  - { de: consulta, para: liquidado, evento: \"liquidou\" }\n", 1)
	mustParse(t, indireto, nil)
}

func TestNaturezaSoEmEstados(t *testing.T) {
	src := strings.Replace(topologiaYAML(""), "papel: externo }", "papel: externo, natureza: externo }", 1)
	mustFail(t, src, `natureza só vale em estados`, nil)
}
