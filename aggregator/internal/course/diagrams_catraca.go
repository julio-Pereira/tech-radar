package course

import "strings"

// The coverage ratchet of the visual retrofit (PLANO-retrofit-visuais §3 and
// §4). A track enters it in the PR that completes it, by setting
// cobertura_completa: true in its course.yaml, and never leaves: from then on,
// every topologia node and every sequencia participant of that track needs an
// icon, and every state of an estados diagram needs a natureza. It is content
// validation in the compiler, not a player feature, so it fits the player
// freeze of 01/dez/2026. The flag lives in each course.yaml rather than in a
// list here so that the per-track retrofit PRs never conflict on this file.

// coberturaCompleta lists what a diagram of a ratcheted track still lacks
// ("" when nothing). fluxo and grafico are out: their nodes are activities
// and series, not components or states.
func coberturaCompleta(d Diagrama) string {
	var falta []string
	switch d.Tipo {
	case "topologia":
		for _, n := range d.Nos {
			if n.Icone == "" {
				falta = append(falta, n.ID)
			}
		}
	case "sequencia":
		for _, p := range d.Participantes {
			if p.Icone == "" {
				falta = append(falta, p.ID)
			}
		}
	case "estados":
		for _, n := range d.Nos {
			if n.Natureza == "" {
				falta = append(falta, n.ID)
			}
		}
	default:
		return ""
	}
	if len(falta) == 0 {
		return ""
	}
	campo := "icone"
	if d.Tipo == "estados" {
		campo = "natureza"
	}
	return "sem " + campo + " em " + strings.Join(falta, ", ") +
		" (o course.yaml da trilha tem cobertura_completa: true; sem ícone que sirva, registre em \"Pedidos ao player\" de web/docs/auditoria-retrofit/<trilha>.md)"
}
