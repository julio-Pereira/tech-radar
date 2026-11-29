package course

import (
	"fmt"
	"html"
	"strings"
	"unicode/utf8"
)

// Indicators per step (Fase 1.9, plan §5.2): authored text, not telemetry.
// A diagram with animacao may declare up to 3; a step sets a value and a
// nature (the catalog of §4.1), and the value is cumulative, like the
// states. Until a step sets it, an indicator shows "—".

const (
	indicadoresMax     = 3
	indicadorRotuloMax = 18
	indicadorValorMax  = 24
)

type indicadorSpec struct {
	ID     string `yaml:"id"`
	Rotulo string `yaml:"rotulo"`
}

type indicadorValorSpec struct {
	Valor    string `yaml:"valor"`
	Natureza string `yaml:"natureza"`
}

// DiagramaIndicador is one card's definition.
type DiagramaIndicador struct {
	ID     string `json:"id"`
	Rotulo string `json:"rotulo"`
}

// DiagramaIndicadorValor is an indicator's value after a step.
type DiagramaIndicadorValor struct {
	Valor    string `json:"valor"`
	Natureza string `json:"natureza,omitempty"`
}

func (v *diagramaValidator) indicadoresDef(specs []indicadorSpec) []DiagramaIndicador {
	if len(specs) > indicadoresMax {
		v.fail("indicadores: %d (máximo %d)", len(specs), indicadoresMax)
	}
	seen := map[string]bool{}
	var out []DiagramaIndicador
	for i, s := range specs {
		v.id(fmt.Sprintf("indicadores[%d]", i), s.ID, seen)
		r := strings.TrimSpace(s.Rotulo)
		if r == "" {
			v.fail("indicador %q: rotulo é obrigatório", s.ID)
		} else if n := utf8.RuneCountInString(r); n > indicadorRotuloMax {
			v.fail("indicador %q: rotulo com %d caracteres (máximo %d)", s.ID, n, indicadorRotuloMax)
		}
		out = append(out, DiagramaIndicador{ID: s.ID, Rotulo: r})
	}
	return out
}

// indicadoresPasso applies one step's values to the running state and
// returns the cumulative values and the ids this step changed.
func (v *diagramaValidator) indicadoresPasso(where string, set map[string]indicadorValorSpec, defs []DiagramaIndicador, estado map[string]DiagramaIndicadorValor) (map[string]DiagramaIndicadorValor, []string) {
	known := map[string]bool{}
	for _, d := range defs {
		known[d.ID] = true
	}
	for id, val := range set {
		if !known[id] {
			v.fail("%s.indicadores: %q não é um indicador declarado", where, id)
			continue
		}
		valor := strings.TrimSpace(val.Valor)
		if valor == "" {
			v.fail("%s.indicadores.%s: valor é obrigatório", where, id)
		} else if n := utf8.RuneCountInString(valor); n > indicadorValorMax {
			v.fail("%s.indicadores.%s: valor com %d caracteres (máximo %d)", where, id, n, indicadorValorMax)
		}
		if val.Natureza != "" {
			if _, ok := diagramaNaturezas[val.Natureza]; !ok {
				v.fail("%s.indicadores.%s: natureza %q fora do catálogo (%s)", where, id, val.Natureza, diagramaNaturezasLista)
			}
		}
		estado[id] = DiagramaIndicadorValor{Valor: valor, Natureza: val.Natureza}
	}
	var mudou []string
	out := map[string]DiagramaIndicadorValor{}
	for _, d := range defs { // declaration order, so the output is stable
		if _, ok := set[d.ID]; ok {
			mudou = append(mudou, d.ID)
		}
		if val, ok := estado[d.ID]; ok {
			out[d.ID] = val
		}
	}
	if len(out) == 0 {
		out = nil
	}
	return out, mudou
}

// indicadoresTexto is the change list of a step for the textual
// description: "Resposta do SPI: prazo vencido; Reenvio: bloqueado".
func indicadoresTexto(defs []DiagramaIndicador, p DiagramaPasso) string {
	rot := map[string]string{}
	for _, d := range defs {
		rot[d.ID] = d.Rotulo
	}
	var parts []string
	for _, id := range p.IndicadoresMudou {
		parts = append(parts, html.EscapeString(rot[id]+": "+p.Indicadores[id].Valor))
	}
	return strings.Join(parts, "; ")
}
