package course

import (
	"strings"
	"testing"
)

// Fase 1.9, §5.2: indicators per step, cumulative and validated.

func comIndicadores(defs, passos string) string {
	return topologiaYAML("indicadores:\n" + defs + "animacao:\n" + passos)
}

const indDefs = `  - { id: spi, rotulo: "Resposta do SPI" }
  - { id: reenvio, rotulo: "Reenvio" }
`

func TestIndicadoresCumulativos(t *testing.T) {
	d := mustParse(t, comIndicadores(indDefs, `  - legenda: "A ordem segue ao SPI"
    indicadores: { spi: { valor: "aguardando", natureza: externo } }
  - legenda: "Nada muda nos indicadores"
    estados: { kafka: ativo }
  - legenda: "O SPI não responde no prazo"
    indicadores:
      spi: { valor: "prazo vencido", natureza: indeterminado }
      reenvio: { valor: "bloqueado", natureza: falha }
`), nil)
	if len(d.Indicadores) != 2 || d.Indicadores[0].Rotulo != "Resposta do SPI" {
		t.Fatalf("defs: %+v", d.Indicadores)
	}
	p := d.Animacao
	if p[0].Indicadores["spi"].Valor != "aguardando" || strings.Join(p[0].IndicadoresMudou, ",") != "spi" {
		t.Fatalf("step 1: %+v", p[0])
	}
	// Cumulative: step 2 keeps step 1's value and changes nothing.
	if p[1].Indicadores["spi"].Valor != "aguardando" || p[1].IndicadoresMudou != nil {
		t.Fatalf("step 2: %+v", p[1])
	}
	if p[2].Indicadores["spi"].Natureza != "indeterminado" || p[2].Indicadores["reenvio"].Valor != "bloqueado" || strings.Join(p[2].IndicadoresMudou, ",") != "spi,reenvio" {
		t.Fatalf("step 3: %+v", p[2])
	}
	if p[0].Indicadores["reenvio"].Valor != "" {
		t.Fatalf("an indicator without value yet must be absent (\"—\"): %+v", p[0].Indicadores)
	}
	// The textual description lists the values after each step that sets them.
	fig := figureHTML("kafka", d)
	if !strings.Contains(fig, "O SPI não responde no prazo — Resposta do SPI: prazo vencido; Reenvio: bloqueado") {
		t.Fatalf("description without the indicators:\n%s", fig)
	}
}

func TestIndicadoresErros(t *testing.T) {
	ok := `  - legenda: "Passo"
    indicadores: { spi: { valor: "aguardando" }, reenvio: { valor: "livre" } }
`
	quatro := indDefs + "  - { id: a, rotulo: \"A\" }\n  - { id: b, rotulo: \"B\" }\n"
	cases := []struct{ name, src, want string }{
		{"limite", comIndicadores(quatro, ok), "indicadores: 4 (máximo 3)"},
		{"rotulo longo", comIndicadores("  - { id: spi, rotulo: \"Resposta do SPI no prazo\" }\n", `  - legenda: "Passo"
    indicadores: { spi: { valor: "x" } }
`), "rotulo com 24 caracteres (máximo 18)"},
		{"id desconhecido", comIndicadores(indDefs, strings.Replace(ok, "reenvio:", "fila:", 1)), `"fila" não é um indicador declarado`},
		{"valor longo", comIndicadores(indDefs, strings.Replace(ok, `"aguardando"`, `"aguardando a resposta do SPI"`, 1)), "valor com 28 caracteres (máximo 24)"},
		{"natureza", comIndicadores(indDefs, strings.Replace(ok, `{ valor: "livre" }`, `{ valor: "livre", natureza: verde }`, 1)), `natureza "verde" fora do catálogo`},
		{"nunca definido", comIndicadores(indDefs, `  - legenda: "Passo"
    indicadores: { spi: { valor: "aguardando" } }
`), `indicador "reenvio": nenhum passo o define`},
		{"sem animacao", topologiaYAML("indicadores:\n" + indDefs), "indicadores só valem num diagrama com animacao"},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) { mustFail(t, c.src, c.want, nil) })
	}
}
