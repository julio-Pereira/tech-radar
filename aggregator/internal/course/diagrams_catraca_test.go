package course

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// PLANO-retrofit-visuais §3: once a track is in trilhasComCoberturaCompleta,
// a component without an icon or a state without a natureza fails the build.
// A valid and an invalid case per type, plus a track outside the list.

func topologiaCatraca(icone string) string {
	return `id: fixture
tipo: topologia
titulo: "O gateway grava no Postgres"
descricao: "` + descricaoOK + `"
nos:
  - { id: gateway, rotulo: "pix-gateway", col: 0, row: 0, icone: servico }
  - { id: pg, rotulo: "Postgres", col: 1, row: 0` + icone + ` }
arestas:
  - { de: gateway, para: pg, rotulo: "INSERT" }
`
}

func sequenciaCatraca(icone string) string {
	return `id: fixture
tipo: sequencia
titulo: "O gateway pede ao PSP"
descricao: "` + descricaoOK + `"
participantes:
  - { id: gw, rotulo: "pix-gateway", icone: servico }
  - { id: psp, rotulo: "PSP"` + icone + ` }
mensagens:
  - { de: gw, para: psp, rotulo: "pagamento" }
`
}

const estadosCatracaSemNatureza = `  - { id: enviado, rotulo: "ENVIADO_AO_SPI", col: 0, row: 0, natureza: externo }
  - { id: verificacao, rotulo: "EM_VERIFICACAO", col: 1, row: 0, natureza: indeterminado }
  - { id: liquidado, rotulo: "LIQUIDADO", col: 2, row: 0 }
  - { id: revertido, rotulo: "REVERTIDO", col: 1, row: 1, natureza: falha }
`

// loadCatraca writes one diagram into a scratch course and loads it as slug.
func loadCatraca(t *testing.T, slug, src string) error {
	t.Helper()
	dir := t.TempDir()
	if err := os.MkdirAll(filepath.Join(dir, "diagramas"), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "diagramas", "fixture.yaml"), []byte(src), 0o644); err != nil {
		t.Fatal(err)
	}
	_, err := loadDiagramas(dir, slug, nil)
	return err
}

func TestCatracaCoberturaCompleta(t *testing.T) {
	trilhasComCoberturaCompleta["catraca-teste"] = true
	t.Cleanup(func() { delete(trilhasComCoberturaCompleta, "catraca-teste") })

	casos := []struct {
		nome, src, falta string
	}{
		{"topologia completa", topologiaCatraca(", icone: banco"), ""},
		{"topologia sem ícone", topologiaCatraca(""), "sem icone em pg"},
		{"sequencia completa", sequenciaCatraca(", icone: instituicao"), ""},
		{"sequencia sem ícone", sequenciaCatraca(""), "sem icone em psp"},
		{"estados completo", pixEstados(pixValido), ""},
		{"estados sem natureza", pixEstados(estadosCatracaSemNatureza), "sem natureza em liquidado"},
	}
	for _, c := range casos {
		t.Run(c.nome, func(t *testing.T) {
			err := loadCatraca(t, "catraca-teste", c.src)
			switch {
			case c.falta == "" && err != nil:
				t.Fatalf("diagrama completo recusado: %v", err)
			case c.falta != "" && err == nil:
				t.Fatalf("diagrama incompleto aceito; queria %q", c.falta)
			case c.falta != "" && !strings.Contains(err.Error(), c.falta):
				t.Fatalf("erro %q não diz %q", err, c.falta)
			}
		})
	}
}

// Outside the list the same gaps only inform (cmd/cobertura), they do not fail.
func TestCatracaForaDaLista(t *testing.T) {
	if err := loadCatraca(t, "fora-da-lista", topologiaCatraca("")); err != nil {
		t.Fatalf("trilha fora da lista não deve falhar: %v", err)
	}
}
