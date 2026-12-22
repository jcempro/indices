"""Lâminas abertas CVM (ODbL). Entrada ZIP em memória, saída agregada, sem cadastros."""
from collections import Counter, defaultdict
import csv
from decimal import Decimal
import io
import json
import sys
import zipfile

ROTULOS = {"IBOVESPA": "ibov", "SP500 BR": "sp500", "IDIV": "idiv", "IFIX": "ifix"}


def consenso(valores):
    contagem = Counter(valores)
    candidatos = [v for v in contagem if contagem[v] == max(contagem.values())]
    if max(candidatos) - min(candidatos) > 1:
        raise ValueError("Empate material")
    valor = min(candidatos)
    if sum(abs(v - valor) <= 1 for v in valores) * 2 <= len(valores):
        raise ValueError("Sem maioria")
    return valor


def extrair(blob, corte):
    ano, fim = int(corte[:4]), int(corte[4:])
    z = zipfile.ZipFile(io.BytesIO(blob))
    if len(z.namelist()) != len(set(z.namelist())) or sum(i.file_size for i in z.infolist()) > 64 * 1024**2:
        raise ValueError("ZIP incompatível")

    def linhas(parte):
        with z.open(f"lamina_fi_{parte}{corte}.csv") as arq:
            yield from csv.DictReader(io.TextIOWrapper(arq, encoding="latin1"), delimiter=";")

    def chave(r):
        return (r.get("CNPJ_FUNDO_CLASSE") or r.get("CNPJ_FUNDO"), r.get("ID_SUBCLASSE"), r["DT_COMPTC"])

    rotulos = defaultdict(set)
    for r in linhas(""):
        if chave(r)[0] and r["DT_COMPTC"][:7] == f"{ano}-{fim:02}":
            rotulos[chave(r)].add(ROTULOS.get(r["INDICE_REFER"].strip().upper()))
    series = defaultdict(lambda: defaultdict(list))
    for r in linhas("rentab_mes_"):
        k = chave(r)
        if len(rotulos[k]) != 1 or None in rotulos[k]:
            continue
        mes = int(r["MES_RENTAB"])
        if 1 <= mes <= fim:
            taxa = Decimal(r["PR_VARIACAO_INDICE_REFER_MES"] or "NaN") * 100
            if taxa.is_finite() and -10000 < taxa <= 10000 and taxa == int(taxa):
                series[k][mes].append(int(taxa))
    amostras = defaultdict(list)
    for k, meses in series.items():
        if len(meses) == fim and all(len(v) == 1 for v in meses.values()):
            valores = [meses[m][0] for m in range(1, fim + 1)]
            if any(valores) and valores.count(0) < 2:
                amostras[next(iter(rotulos[k]))].append(valores)
    saida = {}
    for id_serie, linhas_validas in amostras.items():
        try:
            saida[id_serie] = [consenso(coluna) for coluna in zip(*linhas_validas)]
        except ValueError as erro:
            print(id_serie, erro, file=sys.stderr)
    return saida


if __name__ == "__main__":
    print(json.dumps(extrair(sys.stdin.buffer.read(), sys.argv[1])))
