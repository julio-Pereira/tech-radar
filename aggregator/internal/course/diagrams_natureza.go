package course

import (
	"sort"
	"strings"
)

// The nature of a state (Fase 1.9, plan §4). Optional, only in diagrams of
// type estados. The glyph comes from the nature, never from the author's
// taste, and is written to the compiled node as its icon (a symbol of the
// Fase 1.8 sprite), so the renderer draws it like any other icon. A neutral
// state has no glyph: that is what makes the others stand out.
var diagramaNaturezas = map[string]string{
	"neutro":        "",
	"externo":       "est-enviar",
	"indeterminado": "est-ampulheta",
	"sucesso":       "est-confirmado",
	"falha":         "est-desfeito",
}

var diagramaNaturezasLista = func() string {
	ks := make([]string, 0, len(diagramaNaturezas))
	for k := range diagramaNaturezas {
		ks = append(ks, k)
	}
	sort.Strings(ks)
	return strings.Join(ks, ", ")
}()

// natureza validates a node's nature and returns its glyph.
func (v *diagramaValidator) natureza(where, natureza string) string {
	glifo, ok := diagramaNaturezas[natureza]
	if !ok {
		v.fail("%s: natureza %q fora do catálogo (%s)", where, natureza, diagramaNaturezasLista)
	}
	return glifo
}

// naturezasDoCiclo checks the rules that encode the lesson (§4.2):
//   - an indeterminate result is never an end (it is not in finais);
//   - from an indeterminate state some path reaches a final state;
//   - a final state with a nature ends well or badly: sucesso or falha.
func (v *diagramaValidator) naturezasDoCiclo(d Diagrama) {
	finais := map[string]bool{}
	for _, f := range d.Finais {
		finais[f] = true
	}
	saidas := map[string][]string{}
	for _, a := range d.Arestas {
		saidas[a.De] = append(saidas[a.De], a.Para)
	}
	for _, n := range d.Nos {
		switch {
		case n.Natureza == "indeterminado" && finais[n.ID]:
			v.fail("%q: indeterminado nunca é final; um resultado desconhecido termina em sucesso ou falha depois da consulta ou da conciliação", n.ID)
		case n.Natureza == "indeterminado" && !alcancaFinal(n.ID, saidas, finais):
			v.fail("%q: indeterminado sem caminho até um estado final", n.ID)
		case finais[n.ID] && n.Natureza != "" && n.Natureza != "sucesso" && n.Natureza != "falha":
			v.fail("%q: um estado final tem natureza sucesso ou falha, não %q", n.ID, n.Natureza)
		}
	}
}

func alcancaFinal(de string, saidas map[string][]string, finais map[string]bool) bool {
	visto := map[string]bool{de: true}
	fila := []string{de}
	for len(fila) > 0 {
		cur := fila[0]
		fila = fila[1:]
		for _, p := range saidas[cur] {
			if finais[p] {
				return true
			}
			if !visto[p] {
				visto[p] = true
				fila = append(fila, p)
			}
		}
	}
	return false
}
