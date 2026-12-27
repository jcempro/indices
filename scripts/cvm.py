"""Lâminas abertas CVM (ODbL). Entrada ZIP em memória, saída agregada, sem cadastros."""
from collections import Counter, defaultdict
import csv
from decimal import Decimal
import io
import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

with (Path(__file__).resolve().parents[1] / "config" / "coleta.json").open(encoding="utf8") as arquivo:
    CVM = json.load(arquivo)["cvm"]
ROTULOS = CVM["rotulos"]


def consenso(valores):
    contagem = Counter(valores)
    candidatos = [v for v in contagem if contagem[v] == max(contagem.values())]
    if max(candidatos) - min(candidatos) > 1:
        raise ValueError("Empate material")
    valor = min(candidatos)
    if sum(abs(v - valor) <= 1 for v in valores) * 2 <= len(valores):
        raise ValueError("Sem maioria")
    return valor


def confirmar_historico(linhas, rotulos, chave, ano, controle):
    """Verificação independente da sequência preservada. Nunca corrige um valor."""
    from math import prod
    confirmadas = {}
    mensais = defaultdict(dict)
    anuais = defaultdict(list)
    def registro(r):
        k = chave(r)
        if len(rotulos[k]) == 1:
            id_serie = next(iter(rotulos[k]))
            if id_serie in controle:
                return (id_serie, k)
    for r in linhas("rentab_mes_"):
        ref = registro(r)
        if ref and r["PR_VARIACAO_INDICE_REFER_MES"]:
            m = int(r["MES_RENTAB"])
            grupo = mensais[ref]
            grupo[m] = Decimal(r["PR_VARIACAO_INDICE_REFER_MES"]) * 100 if m not in grupo else None
    for r in linhas("rentab_ano_"):
        ref = registro(r)
        if ref and r["ANO_RENTAB"] == str(ano) and r["PR_VARIACAO_INDICE_REFER_ANO"]:
            anuais[ref].append(Decimal(r["PR_VARIACAO_INDICE_REFER_ANO"]) * 100)
    for id_serie, serie in controle.items():
        if len(serie) != 12 or not all(isinstance(v, int) and -10000 < v <= 10000 for v in serie):
            raise ValueError("Controle anual inválido")
        def extremo(margem):
            return (prod(1 + (v + margem) / 10000 for v in serie) - 1) * 10000
        meio = Decimal("0.5")
        minimo, maximo = extremo(-meio) - meio, extremo(meio) + meio
        registros = {k: v for k, v in mensais.items() if k[0] == id_serie}
        # A mesma declaração deve sustentar toda a sequência e seu total anual.
        inteiros = [k for k, v in registros.items() if [v.get(m) for m in range(1, 13)] == serie
                    and len(anuais[k]) == 1 and minimo <= anuais[k][0] <= maximo]
        if not inteiros:
            continue
        for m, valor in enumerate(serie, 1):
            outros = [v[m] for v in registros.values() if v.get(m) not in (None, 0)]
            if not outros or sum(abs(v - valor) <= 2 for v in outros)*2 <= len(outros):
                break
        else:
            confirmadas[id_serie] = serie
    return confirmadas


def pesquisar_ifix(linhas):
    """Só triagem. Um nome parecido nunca autoriza importar a rentabilidade."""
    registros = candidatos = exatos = 0
    for linha in linhas:
        registros += 1
        bruto = linha["INDICE_REFER"].strip().upper()
        nome = re.sub("[^A-Z0-9]", "", unicodedata.normalize("NFKD", bruto))
        if ROTULOS.get(bruto) == "ifix":
            exatos += 1
        elif re.search(r"IFIX|FII|FUNDOS?(?:DEINVESTIMENTOS?)?IMOB", nome):
            candidatos += 1
    if not registros:
        raise ValueError("Lâmina sem registros")
    return dict(registros=registros, exatos=exatos, candidatos=candidatos)


def extrair(blob, corte, controle=None, pesquisar=False):
    ano, fim = int(corte[:4]), int(corte[4:])
    z = zipfile.ZipFile(io.BytesIO(blob))
    if len(z.namelist()) != len(set(z.namelist())) or sum(i.file_size for i in z.infolist()) > CVM["bytesExtraidos"]:
        raise ValueError("ZIP incompatível")

    def linhas(parte):
        with z.open(f"lamina_fi_{parte}{corte}.csv") as arq:
            yield from csv.DictReader(io.TextIOWrapper(arq, encoding="latin1"), delimiter=";")

    if pesquisar:
        return pesquisar_ifix(linhas(""))

    def chave(r):
        return (r.get("CNPJ_FUNDO_CLASSE") or r.get("CNPJ_FUNDO"), r.get("ID_SUBCLASSE"), r["DT_COMPTC"])

    rotulos = defaultdict(set)
    for r in linhas(""):
        if chave(r)[0] and r["DT_COMPTC"][:7] == f"{ano}-{fim:02}":
            rotulos[chave(r)].add(ROTULOS.get(r["INDICE_REFER"].strip().upper()))
    if controle and ano <= 2021 and fim == 12:
        return confirmar_historico(linhas, rotulos, chave, ano, controle)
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
    modo = sys.argv[2] if len(sys.argv) == 3 else None
    pesquisa = modo == "--ifix"
    controle = json.loads(modo) if modo and not pesquisa else None
    print(json.dumps(extrair(sys.stdin.buffer.read(), sys.argv[1], controle, pesquisa)))
