#!/usr/bin/env python3
"""Repertorio de fuentes: agencia → producto (→ archivo, en la fase 2).

Entrada:
  data/fuentes/estadisticas-inventario-2026-12-02.csv  (813 productos de estadisticas.pr.gov)
  data/fuentes/estadisticas-calendario-2026.json       (calendario oficial del Instituto)
  data/fuentes/fuentes-leyes.json                      (informes que una ley exige; solo con ley confirmada)
Salida:
  data/fuentes/repertorio-fuentes.json     (lo que carga la migración y la página)
  data/fuentes/repertorio-por-revisar.csv  (agencias propuestas para que el dueño las revise)

Reglas (visibles en la página):
  * Se agrupa por la entidad que PRODUCE el dato. Si el Instituto solo lo
    publica, se nota «publicado por el Instituto de Estadísticas».
  * Estructura muestra solo lo actual: productos de una entidad que existe hoy
    en el organigrama, que estén en el calendario oficial o que tengan una
    frecuencia fija y un dato de 2016 en adelante. Todo lo demás va a la caja
    de fuentes, ligado a la entidad que lo creó (o a su sucesora).
  * Nunca se adivina la agencia de un producto: si el inventario no la trae,
    se PROPONE (campo «propuesta») con la regla que la sugirió, y se queda en la
    caja hasta que el dueño la confirme.
"""
import csv, json, re, unicodedata
from datetime import date

INV = "data/fuentes/estadisticas-inventario-2026-12-02.csv"
CAL = "data/fuentes/estadisticas-calendario-2026.json"
LEYES = "data/fuentes/fuentes-leyes.json"
SAL = "data/fuentes/repertorio-fuentes.json"
REV = "data/fuentes/repertorio-por-revisar.csv"
HOY = date(2026, 12, 3)

# ---------------------------------------------------------------------------
# Entidades productoras. nodo = id del organigrama (D.org.nodes en data/data.js)
# donde se muestran hoy. relacion: propia (es ese nodo), adscrita (es un
# componente de ese nodo) o sucesora (ya no existe; sus funciones pasaron a ese
# nodo, según la nota del organigrama o la ley citada).
# ---------------------------------------------------------------------------
A = {}
def ag(id, nombre, tipo, nodo=None, relacion=None, nota=None, alias=()):
    A[id] = {"id": id, "nombre": nombre, "tipo": tipo, "nodo": nodo, "relacion": relacion if nodo else None, "nota": nota, "_alias": list(alias)}

ag("inst", "Instituto de Estadísticas de Puerto Rico", "pr", "inst", "propia", alias=["Instituto de Estadísticas de Puerto Rico", "Instituto de Estadísticas"])
ag("trab", "Departamento del Trabajo y Recursos Humanos", "pr", "trab", "propia", alias=["Departamento del Trabajo y Recursos Humanos (DTRH)", "Departamento del Trabajo y Recursos Humanos"])
ag("salud", "Departamento de Salud", "pr", "salud", "propia", alias=["Departamento de Salud"])
ag("educ", "Departamento de Educación", "pr", "educ", "propia", alias=["Departamento de Educación"])
ag("corr", "Departamento de Corrección y Rehabilitación", "pr", "corr", "propia", alias=["Departamento de Corrección y Rehabilitación (DCR)", "Departamento de Corrección"])
ag("jp", "Junta de Planificación", "pr", "jp", "propia", alias=["Junta de Planificación (JP)"])
ag("pmujeres", "Oficina de la Procuradora de las Mujeres", "pr", "pmujeres", "propia", alias=["Oficina de la Procuradora de las Mujeres (OPM)"])
ag("hac", "Departamento de Hacienda", "pr", "hac", "propia", alias=["Departamento de Hacienda (DH)", "Departamento de Hacienda"])
ag("policia", "Negociado de la Policía de Puerto Rico", "pr", "dsp", "adscrita", "Negociado del Departamento de Seguridad Pública (Ley 20-2017).", alias=["Policía de Puerto Rico (PPR)", "Policía de Puerto Rico"])
ag("bomberos", "Negociado del Cuerpo de Bomberos de Puerto Rico", "pr", "dsp", "adscrita", "Negociado del Departamento de Seguridad Pública (Ley 20-2017).", alias=["Negociado del Cuerpo de Bomberos de Puerto Rico"])
ag("911", "Negociado de Sistemas de Emergencias 9-1-1", "pr", "dsp", "adscrita", "Negociado del Departamento de Seguridad Pública (Ley 20-2017).", alias=["Negociado de Sistemas de Emergencias 9-1-1", "Junta de Gobierno del Servicio 9-1-1 (JG911)"])
ag("conserv", "Corporación del Conservatorio de Música de Puerto Rico", "pr", "conserv", "propia", alias=["Corporación del Conservatorio de Música de Puerto Rico (CCM)"])
ag("telecom", "Negociado de Telecomunicaciones (antes Junta Reglamentadora de Telecomunicaciones)", "pr", "jrsp", "adscrita", "Desde la Ley 211-2018 es parte de la Junta Reglamentadora de Servicio Público.", alias=["Junta Reglamentadora de Telecomunicaciones (JRTPR)"])
ag("turismo", "Compañía de Turismo de Puerto Rico", "pr", "ddec", "adscrita", "Consolidada en el DDEC (nota 5 del organigrama).", alias=["Compañía de Turismo de Puerto Rico (CTPR) = Compañía de Turismo de Puerto Rico (CT)", "Compañía de Turismo"])
ag("aaa", "Autoridad de Acueductos y Alcantarillados", "pr", "aaa", "propia", alias=["Autoridad de Acueductos y Alcantarillados (AAA)"])
ag("drna", "Departamento de Recursos Naturales y Ambientales", "pr", "drna", "propia", alias=["Departamento de Recursos Naturales y Ambientales (DRNA)"])
ag("estado", "Departamento de Estado", "pr", "estado", "propia", alias=["Departamento de Estado (DE)"])
ag("assmca", "Administración de Servicios de Salud Mental y Contra la Adicción", "pr", "assmca", "propia", alias=["Administración de Servicios de Salud Mental y Contra la Adicción (ASSMCA)"])
ag("just", "Departamento de Justicia", "pr", "just", "propia", alias=["Departamento de Justicia (DJ)"])
ag("upr", "Universidad de Puerto Rico", "pr", "upr", "propia", alias=["Universidad de Puerto Rico (UPR)"])
ag("ddec", "Departamento de Desarrollo Económico y Comercio", "pr", "ddec", "propia", alias=["Departamento de Desarrollo Económico y Comercio (DDEC)", "Deparamento de Desarrollo Económico y Comercio (DDEC)", "Departamento de Desarrollo Económico"])
ag("agric", "Departamento de Agricultura", "pr", "agric", "propia", alias=["Departamento de Agricultura (DA)", "Departamento de Agricultura (DA) y U.S. Department of Agriculture (USDA)"])
ag("aee", "Autoridad de Energía Eléctrica", "pr", "aee", "propia", alias=["Autoridad de Energía Eléctrica (AEE)"])
ag("familia", "Departamento de la Familia", "pr", "familia", "propia", alias=["Departamento de la Familia (DF)"])
ag("cfse", "Corporación del Fondo del Seguro del Estado", "pr", "cfse", "propia", alias=["Corporación del Fondo del Seguro del Estado (CFSE)", "Corporación del Fondo del Seguro del Estado"])
ag("avp", "Administración de Vivienda Pública", "pr", "avp", "propia", alias=["Administración de Vivienda Pública (AVP)"])
ag("jca", "Junta de Calidad Ambiental", "pr", "drna", "sucesora", "El DRNA absorbió la Junta de Calidad Ambiental (Ley 171-2018, nota 6 del organigrama).", alias=["Junta de Calidad Ambiental (JCA)"])
ag("ads", "Autoridad de Desperdicios Sólidos", "pr", "drna", "sucesora", "El DRNA absorbió la Autoridad de Desperdicios Sólidos (Ley 171-2018, nota 6 del organigrama).", alias=["Autoridad de Desperdicios Sólidos en Puerto Rico (ADS)"])
ag("parques", "Compañía de Parques Nacionales", "pr", "drna", "sucesora", "El DRNA absorbió el programa de Parques Nacionales (Ley 171-2018, nota 6 del organigrama).", alias=["Compañía de Parques Nacionales de Puerto Rico (CPNPR) = Compañía de Parques Nacionales de Puerto Rico (CPN)"])
ag("procedad", "Oficina del Procurador de las Personas de Edad Avanzada", "pr", "procedad", "propia", alias=["Oficina del Procurador de las Personas de Edad Avanzada (OPPEA)"])
ag("ocs", "Oficina del Comisionado de Seguros", "pr", "ocs", "propia", alias=["Oficina del Comisionado de Seguros (OCS)"])
ag("cce", "Compañía de Comercio y Exportación", "pr", "ddec", "adscrita", "Consolidada en el DDEC (nota 5 del organigrama).", alias=["Compañía de Comercio y Exportación de Puerto Rico (CCE)"])
ag("asr", "Administración de los Sistemas de Retiro", "pr", "jretiro", "sucesora", "La Junta de Retiro asumió los sistemas de retiro (Ley 106-2017).", alias=["Administración de los Sistemas de Retiro de los Empleados del Gobierno y la Judicatura (ASR)", "Sistemas de Retiro para Maestros (SRM)"])
ag("jretiro", "Junta de Retiro del Gobierno de Puerto Rico", "pr", "jretiro", "propia", alias=["Junta de Retiro del Gobierno de Puerto Rico"])
ag("ocif", "Oficina del Comisionado de Instituciones Financieras", "pr", "ocif", "propia", alias=["Oficina del Comisionado de Instituciones Financieras (OCIF)", "Oficina del Comisionado de Instituciones Financieras"])
ag("contr", "Oficina del Contralor de Puerto Rico", "pr", "contr", "propia", alias=["Oficina del Contralor de Puerto Rico (OCPR)"])
ag("cee", "Comisión Estatal de Elecciones", "pr", "cee", "propia", alias=["Comisión Estatal de Elecciones (CEE)"])
ag("acuden", "Administración para el Cuidado Integral de la Niñez", "pr", "acuden", "propia", alias=["Administración para el Cuidado Integral de la Niñez (ACUDEN)"])
ag("ases", "Administración de Seguros de Salud", "pr", "ases", "propia", alias=["Administración de Seguros de Salud de Puerto Rico (ASES)", "Administración de Seguros de Salud"])
ag("procpac", "Oficina de la Procuradora del Paciente", "pr", "procpac", "propia", alias=["Oficina de la Procuradora del Paciente (OPP)"])
ag("jrt", "Junta de Relaciones del Trabajo", "pr", "jrt", "propia", alias=["Junta de Relaciones del Trabajo (JRT)"])
ag("dtop", "Departamento de Transportación y Obras Públicas", "pr", "dtop", "propia", alias=["Departamento de Transportación y Obras Públicas (DTOP)"])
ag("ati", "Autoridad de Transporte Integrado", "pr", "ati", "propia", alias=["Autoridad de Transporte Integrado (ATI)"])
ag("daco", "Departamento de Asuntos del Consumidor", "pr", "daco", "propia", alias=["Departamento de Asuntos del Consumidor (DACO)"])
ag("oeppe", "Oficina Estatal de Política Pública Energética", "pr", "ddec", "sucesora", "Consolidada en el DDEC (nota 5 del organigrama).", alias=["Oficina Estatal de Política Pública Energética (OEPPE)"])
ag("ogpe", "Oficina de Gerencia de Permisos", "pr", "ddec", "adscrita", "Consolidada en el DDEC (nota 5 del organigrama).", alias=["Oficina de Gerencia de Permisos (OGPE)"])
ag("procciud", "Oficina del Procurador del Ciudadano (Ombudsman)", "pr", "procciud", "propia", alias=["Oficina del Procurador del Ciudadano (OMBUDSMAN)"])
ag("afv", "Autoridad para el Financiamiento de la Vivienda", "pr", "afv", "propia", alias=["Autoridad para el Financiamiento de la Vivienda de Puerto Rico (AFVPR) = Autoridad para el Financiamiento de la Vivienda"])
ag("asg", "Administración de Servicios Generales", "pr", "asg", "propia", alias=["Administración de Servicios Generales (ASG)"])
ag("cossec", "Corporación Pública para la Supervisión y Seguro de Cooperativas", "pr", "cossec", "propia", alias=["Corporación Pública para la Supervisión y Seguro de Cooperativas (COSSEC)", "Corporación Pública para la Supervisión y Seguro de Cooperativas"])
ag("eapd", "Escuela de Artes Plásticas y Diseño", "pr", "eapd", "propia", alias=["Escuela de Artes Plásticas"])
ag("aidh", "Administración de la Industria y el Deporte Hípico", "pr", "juegos", "sucesora", "Integrada en la Comisión de Juegos (Ley 81-2019).", alias=["Administración de la Industria y el Deporte Hípico (AIDH)"])
ag("oech", "Oficina Estatal de Conservación Histórica", "pr", "oech", "propia", alias=["Oficina Estatal de Conservación Histórica (OECH)"])
ag("bellas", "Corporación del Centro de Bellas Artes", "pr", "bellas", "propia", alias=["Corporación del Centro de Bellas Artes de Puerto Rico (CBA)"])
ag("csp", "Comisión de Servicio Público", "pr", "jrsp", "sucesora", "Sus funciones pasaron a la Junta Reglamentadora de Servicio Público (Ley 211-2018).", alias=["Comisión de Servicio Público (CSP)"])
ag("acaa", "Administración de Compensaciones por Accidentes de Automóviles", "pr", "acaa", "propia", alias=["Administración de Compensaciones por Accidentes de Automóviles (ACAA)"])
ag("adsef", "Administración de Desarrollo Socioeconómico de la Familia", "pr", "adsef", "propia", alias=["Administración de Desarrollo Socio Económico de la Familia (ADSEF)"])
ag("asume", "Administración para el Sustento de Menores", "pr", "asume", "propia", alias=["Administración para el Sustento de Menores (ASUME)"])
ag("defens", "Defensoría de las Personas con Impedimentos", "pr", "defens", "propia", alias=["Defensoría de la Persona con Impedimentos (DPI)"])
ag("icf", "Instituto de Ciencias Forenses", "pr", "icf", "propia", alias=["Instituto de Ciencias Forenses (ICF)"])
ag("prits", "Puerto Rico Innovation and Technology Service (PRITS)", "pr", "prits", "propia", alias=["Puerto Rico Innovation and Technology Service (PRITS)"])
ag("cdc", "Comisión de Derechos Civiles", "pr", "cdc", "propia", alias=["Comisión de Derechos Civiles de Puerto Rico = Comisión de Derechos Civiles"])
ag("ocalarh", "Oficina de Capacitación y Asesoramiento en Asuntos Laborales (OCALARH)", "pr", "oatrh", "sucesora", "Sus funciones pasaron a la OATRH (Ley 8-2017).", alias=["Oficina de Capacitación y Asesoramiento en Asuntos Laborales y de Administración de Recursos Humanos (OCALARH)"])
ag("puertos", "Autoridad de los Puertos", "pr", "puertos", "propia", alias=["Autoridad de los Puertos (APPR)", "Autoridad de los Puertos"])
ag("act", "Autoridad de Carreteras y Transportación", "pr", "act", "propia", alias=["Autoridad de Carreteras y Transportación de Puerto Rico (ACT)"])
ag("cst", "Comisión para la Seguridad en el Tránsito", "pr", "cst", "propia", alias=["Comisión para la Seguridad en el Tránsito (CST)"])
ag("pridco", "Compañía de Fomento Industrial", "pr", "pridco", "propia", alias=["Compañía de Fomento Industrial (PRIDCO)"])
ag("oat", "Oficina de Administración de los Tribunales", "pr", "oat", "propia", alias=["Oficina de Administración de los Tribunales (OAT)"])
ag("adfan", "Administración de Familias y Niños", "pr", "adfan", "propia", alias=["Administración de Familias y Niños (ADFAN)"])
ag("viv", "Departamento de la Vivienda", "pr", "viv", "propia", alias=["Departamento de la Vivienda (DV)"])
ag("crim", "Centro de Recaudación de Ingresos Municipales (CRIM)", "municipal", alias=["Centro de Recaudaciones de Ingresos Municipales (CRIM)"])
ag("luma", "LUMA Energy (operador de la red eléctrica)", "privado", "aee", "adscrita", "Operador privado de la transmisión y distribución de la AEE desde 2021; el calendario del Instituto la lista como entidad que publica.", alias=["LUMA Energy"])
ag("v2a", "V2A Consulting", "privado", alias=["Vision to Action (V2A) Consulting = V2A Consulting"])
# Federales: no son parte del organigrama de Puerto Rico; van a la caja con su nombre
ag("census", "U.S. Census Bureau", "federal", alias=["U.S. Census Bureau"])
ag("bls", "U.S. Bureau of Labor Statistics", "federal", alias=["U.S. Bureau of Labor Statistics (BLS)", "U.S. Bureau of Labor Statistics"])
ag("dol", "U.S. Department of Labor", "federal", alias=["U.S. Department of Labor (DOL)"])
ag("noaa", "National Oceanic and Atmospheric Administration", "federal", alias=["National Oceanic and Atmospheric Administration (NOAA)"])
ag("usgs", "U.S. Geological Survey", "federal", alias=["U.S. Geological Survey (USGS)"])
ag("epa", "U.S. Environmental Protection Agency", "federal", alias=["U.S. Environmental Protection Agency (EPA)"])
ag("ssa", "U.S. Social Security Administration", "federal", alias=["U.S. Social Security Administration (SSA)"])
ag("fhwa", "Federal Highway Administration", "federal", alias=["Federal Highway Administration (FHWA)"])
ag("fhfa", "Federal Housing Finance Agency", "federal", alias=["Federal Housing Finance Agency", "U.S. Federal Housing Finance Agency"])
ag("uscg", "U.S. Coast Guard", "federal", alias=["U.S. Coast Guard"])
ag("bankr", "U.S. Bankruptcy Court for the District of Puerto Rico", "federal", alias=["U.S. Bankruptcy Court for the District of Puerto Rico"])
for m in ["Salinas", "Juncos", "San Sebastián", "Yauco", "Trujillo Alto", "Dorado", "Hatillo", "Hormigueros", "Vega Alta", "Utuado"]:
    ag("mun-" + re.sub(r"[^a-z]", "", unicodedata.normalize("NFKD", m.lower()).encode("ascii", "ignore").decode()), "Municipio de " + m, "municipal", alias=["Municipio de " + m])

ALIAS = {}
for a in A.values():
    for s in a.pop("_alias"):
        ALIAS[s] = a["id"]

# Nombres en el campo «agencia» que no son una agencia (el sitio puso ahí otra cosa)
NO_AGENCIA = {"", "Biblioteca Virtual del Sector Publico", "Biblioteca Virtual del Sector Privado", "Biblioteca Virtual de Artículos Científicos", "Objetivo:", "Oficina de Planificación",
              "Página informativa y de referencias sobre la geografíacensal."}  # el sitio puso ahí una descripción

# Propuestas para productos sin agencia: palabra clave en el título → agencia.
# Solo nombres o siglas inequívocas. Nunca se aplican solas: quedan «por revisar».
PROPUESTAS = [
    (r"\bPolic[ií]a\b|\bNPPR\b", "policia"), (r"\bBomberos\b", "bomberos"), (r"\b9-1-1\b", "911"),
    (r"Departamento de Salud|\bDSPR\b", "salud"), (r"Departamento de Educaci[oó]n|\bDEPR\b", "educ"),
    (r"Correcci[oó]n y Rehabilitaci[oó]n", "corr"), (r"Junta de Planificaci[oó]n", "jp"),
    (r"Departamento de Hacienda", "hac"), (r"Departamento del Trabajo|\bDTRH\b", "trab"),
    (r"Departamento de la Familia", "familia"), (r"Departamento de Justicia", "just"),
    (r"\bASSMCA\b", "assmca"), (r"\bASES\b|Plan de Salud del Gobierno", "ases"),
    (r"Recursos Naturales|\bDRNA\b", "drna"), (r"Calidad Ambiental", "jca"),
    (r"Energ[ií]a El[eé]ctrica|\bAEE\b", "aee"), (r"Acueductos|\bAAA\b", "aaa"),
    (r"Compa[ñn][ií]a de Turismo", "turismo"), (r"Universidad de Puerto Rico|\bUPR\b", "upr"),
    (r"Comisi[oó]n Estatal de Elecciones", "cee"), (r"Contralor", "contr"),
    (r"Sistemas? de Retiro", "asr"), (r"Vivienda P[uú]blica", "avp"),
    (r"Departamento de la Vivienda", "viv"), (r"Departamento de Agricultura", "agric"),
    (r"Procuradora? de las Mujeres", "pmujeres"), (r"Instituto de Ciencias Forenses", "icf"),
    (r"Fondo del Seguro del Estado|\bCFSE\b", "cfse"), (r"Census Bureau|Censo de los? Estados Unidos", "census"),
]

FREQ_DIAS = {"Diario": 1, "Semanal": 7, "Quincenal": 15, "Mensual": 31, "Trimestre": 92, "Anual": 366, "Cada 5 Años": 1827, "Decenal": 3653}
MARGEN = {"Diario": 60, "Semanal": 60, "Quincenal": 60, "Mensual": 120, "Trimestre": 200, "Anual": 730, "Cada 5 Años": 730, "Decenal": 1095}
NO_PERIODICO = {"Biblioteca Virtual del Sector Publico", "Biblioteca Virtual del Sector Privado", "Biblioteca Virtual de Artículos Científicos"}

# Calendario → producto del inventario (por su dirección en estadisticas.pr.gov).
# Sin entrada: el calendario la promete pero el sitio no tiene una ficha que le corresponda.
CAL_PRODUCTO = {
    "Accidentes fatales": "accidentes-fatales",
    "Beneficiarios Plan de Salud del Gobierno y Platino": "asegurados-y-elegibles-por-region-y-municipios",
    "Carga y pasajeros aéreos y marítimos": "carga-y-pasajeros-aereos-y-maritimos",
    "Comercio externo": "comercio-externo-de-bienes-de-puerto-rico",
    "Delitos tipo I": "delitos-tipo-i",
    "Estadísticas de Puestos Ocupados en Gobierno": "estadisticas-de-puestos-ocupados-en-el-gobierno",
    "Estadísticas mensuales de la CFSE": "datos-estadisticos-mensuales",
    "HIV AIDS Surveillance Reports": "puerto-rico-hiv-aids-surveillance-summary",
    "Indice de precios al consumidor": "indice-de-precios-al-consumidor-ipc",
    "Informe del Origen de los Registros Hoteleros": "informe-del-origen-de-los-registros-hoteleros",
    "Informe semanal de Enfermedades Arbovirales": "informe-semanal-de-enfermedades-arbovirales",
    "Ingresos netos al fondo general": "ingresos-netos-al-fondo-general",
    "Ingresos y egresos en las instituciones correccionales": "informe-de-ingresos-y-egresos-en-las-instituciones-correccionales-mensual-anual",
    "Mercado y Finanzas de Cooperativas de Ahorro y Crédito": "mercado-y-finanzas-de-cooperativas-de-ahorro-y-credito",
    "Mercado y Finanzas de Instituciones Financieras": "mercado-y-finanzas-de-instituciones-financieras",
    "Monthly Statistics Report": "puerto-rico-tourism-company-monthly-statistics-report",
    "Movimiento de pasajeros de cruceros en el Viejo San Juan": "movimiento-de-pasajeros-de-cruceros-en-el-viejo-san-juan",
    "Población correccional": "informe-de-la-poblacion-correccional-promedio-diario-por-niveles-de-custodia",
    "Puerto Rico Commonwealth population and demographic components of population change; Voting-age (18+) Population Estimates": "estimados-de-poblacion",
    "Puerto Rico Commonwealth population by age and sex": "estimados-de-poblacion",
    "Puerto Rico municipio population": "estimados-de-poblacion",
    "Puerto Rico municipio population by age and sex": "estimados-de-poblacion",
    "Puerto Rico Community Survey 1 year estimates": "encuesta-sobre-la-comunidad-puerto-rico-community-survey",
    "Puerto Rico Community Survey 1-Year PUMS Files": "encuesta-sobre-la-comunidad-puerto-rico-community-survey",
    "Puerto Rico Community Survey 5 years estimates": "encuesta-sobre-la-comunidad-puerto-rico-community-survey",
    "Puerto Rico Community Survey 5-Year Estimates": "encuesta-sobre-la-comunidad-puerto-rico-community-survey",
    "Puerto Rico Community Survey 5-Year PUMS Files": "encuesta-sobre-la-comunidad-puerto-rico-community-survey",
    "Purchasing Managers Index for Manufacturing": "puerto-rico-manufacturing---purchasing-managers-index-pmi",
    "Quarterly Data Series on Business Employment Dynamics": "business-employment-dynamics",
    "Quarterly House Price Index": "house-price-indexes",
    "State Employment and Unemployment": "regional-and-state-employment-and-unemployment",
    "Ventas al detalle": "ventas-al-detalle-infoventas",
    "Ventas y producción de cemento": "produccion-y-ventas-de-cemento",
    "Índice de Costo de Vida": "indice-de-costo-de-vida",
    "Índice de actividad económica": "indice-de-actividad-economica-coincidente",
}
# Calendario: entidad → agencia
CAL_ENTIDAD = {"Instituto de Estadísticas": "inst", "Departamento de Salud": "salud", "U.S. Bureau of Labor Statistics": "bls",
    "Corporación del Fondo del Seguro del Estado": "cfse", "Departamento de Corrección": "corr", "Departamento de Hacienda": "hac",
    "Policía de Puerto Rico": "policia", "Departamento de Desarrollo Económico": "ddec", "Compañía de Turismo": "turismo",
    "Administración de Seguros de Salud": "ases", "LUMA Energy": "luma", "Departamento del Trabajo y Recursos Humanos": "trab",
    "U.S. Census Bureau": "census", "U.S. Federal Housing Finance Agency": "fhfa", "Oficina del Comisionado de Instituciones Financieras": "ocif",
    "Corporación Pública para la Supervisión y Seguro de Cooperativas": "cossec", "Autoridad de los Puertos": "puertos"}

MESES = {m: i + 1 for i, m in enumerate(["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"])}
def periodo_cal(p):
    """Periodo del calendario → último mes que cubre (AAAA-MM), si se puede leer."""
    m = re.match(r"^([A-Z][a-z]{2})-(\d\d)$", p)
    if m: return f"20{m.group(2)}-{MESES[m.group(1)]:02d}"
    m = re.match(r"^(\d{4}) T([1-4])$", p)
    if m: return f"{m.group(1)}-{int(m.group(2)) * 3:02d}"
    m = re.match(r"^Semana (\d+) (\d{4})$", p)
    if m:
        d = date.fromisocalendar(int(m.group(2)), int(m.group(1)), 7); return f"{d.year}-{d.month:02d}"
    return None

def slug(url): return url.rstrip("/").split("/")[-1]

def fin_mes(ym):
    y, m = int(ym[:4]), int(ym[5:7])
    return date(y + (m == 12), m % 12 + 1, 1)

def estado(p, hoy=HOY):
    """Color del producto. La página repite esta misma regla (index.html, FUE.estado)."""
    f = p["frecuencia"]
    if f == "Descontinuado": return "gris", "descontinuado"
    if f not in FREQ_DIAS: return None, "sin-frecuencia"
    ult = p["ultimo_periodo"]
    if ult and ult > f"{hoy.year}-{hoy.month:02d}": ult = None  # periodo en el futuro: error del sitio
    if not ult: return None, "sin-dato"  # sin dato en el sitio no se puede juzgar
    for d, per, *_ in (p.get("calendario") or {}).get("fechas", []):
        cubre = periodo_cal(per)
        if d <= hoy.isoformat() and cubre and cubre > ult:
            return ("rojo" if p.get("ley") else "amarillo"), "calendario"
    edad = (hoy - fin_mes(ult)).days
    if edad <= FREQ_DIAS[f] + MARGEN[f]: return "verde", "al-dia"
    return ("rojo" if p.get("ley") else "amarillo"), "frecuencia"

def main():
    filas = list(csv.DictReader(open(INV, encoding="utf-8")))
    cal = json.load(open(CAL, encoding="utf-8"))
    try: leyes = json.load(open(LEYES, encoding="utf-8"))["informes"]
    except FileNotFoundError: leyes = []
    ley_por = {l["producto"]: l for l in leyes}
    prods, vistos, revisar = [], {}, []
    for r in filas:
        s = slug(r["url"])
        if s in vistos: continue
        ag_txt = r["agencia"].strip()
        aid = ALIAS.get(ag_txt)
        prop = None
        if aid is None:
            if ag_txt not in NO_AGENCIA and len(ag_txt) < 90:
                raise SystemExit(f"Agencia sin registrar: {ag_txt!r} ({s})")
            texto = r["producto"]
            for rx, cand in PROPUESTAS:
                if re.search(rx, texto):
                    prop = {"agencia": cand, "regla": rx}; break
        p = {"id": s, "titulo": r["producto"].strip(), "categoria": r["categoria"], "tipo": r["tipo"] if len(r["tipo"]) < 60 and not r["tipo"].startswith(("Policia", "Municipio")) else "",
             "agencia": aid, "agencia_listada": ag_txt if aid or ag_txt == "Oficina de Planificación" else "", "propuesta": prop,
             "frecuencia": r["frecuencia_declarada"], "ultimo_periodo": r["ultimo_periodo_referencia"] or None,
             "ultima_subida": r["ultima_subida"] or None, "archivos": int(r["archivos_en_sitio"] or 0), "formatos": r["formatos"],
             "url": r["url"], "externos": [u for u in r["enlaces_externos"].split() if u.startswith("http")][:5],
             "calendario": None, "ley": None}
        vistos[s] = p; prods.append(p)
    # Calendario: cada serie se amarra a su producto (o crea uno si el sitio no lo tiene)
    for sr in cal["series"]:
        aid = CAL_ENTIDAD[sr["entidad"]]
        s = CAL_PRODUCTO.get(sr["serie"])
        if s:
            p = vistos[s]
            if p["agencia"] is None: p["agencia"], p["agencia_nota"] = aid, "Agencia según el calendario oficial del Instituto (el sitio no la indica)."
        else:
            s = "cal-" + re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", sr["serie"].lower()).encode("ascii", "ignore").decode()).strip("-")
            p = {"id": s, "titulo": sr["serie"], "categoria": "", "tipo": "", "agencia": aid, "agencia_listada": sr["entidad"], "propuesta": None,
                 "frecuencia": "", "ultimo_periodo": None, "ultima_subida": None, "archivos": 0,
                 "formatos": "", "url": None, "externos": [], "calendario": None, "ley": None,
                 "agencia_nota": "Está en el calendario oficial del Instituto, pero estadisticas.pr.gov no tiene una ficha para este producto."}
            vistos[s] = p; prods.append(p)
        c = p["calendario"] or {"series": [], "fechas": []}
        c["series"].append(sr["serie"]); c["fechas"] += [[d, per, sr["serie"]] for d, per in sr["fechas"]]; c["fechas"].sort()
        p["calendario"] = c
        if p["frecuencia"] not in FREQ_DIAS:  # el sitio no la indica: se deduce del calendario oficial
            n = len(sr["fechas"]); f = "Semanal" if n >= 40 else "Mensual" if n >= 10 else "Trimestre" if n >= 3 else ""
            if f: p["frecuencia"], p["frecuencia_calendario"] = f, True
    for p in prods:
        if p["id"] in ley_por: p["ley"] = {k: v for k, v in ley_por[p["id"]].items() if k != "producto"}
        a = A.get(p["agencia"]) if p["agencia"] else None
        col, motivo = estado(p)
        p["estado"], p["motivo"] = col, motivo
        if p["calendario"]:
            prox = [x for x in p["calendario"]["fechas"] if x[0] >= HOY.isoformat()]
            p["proximo"] = prox[0] if prox else None
        # ¿Estructura (lo actual) o caja de fuentes?
        actual = bool(a and a["nodo"] and a["relacion"] != "sucesora" and a["tipo"] in ("pr", "privado"))
        reciente = (p["ultimo_periodo"] or "") >= "2016"
        if actual and p["calendario"]: p["lugar"] = "estructura"
        elif actual and p["frecuencia"] in FREQ_DIAS and reciente and p["tipo"] not in NO_PERIODICO: p["lugar"] = "estructura"
        else: p["lugar"] = "caja"
        if p["propuesta"]:
            revisar.append([p["id"], p["titulo"], p["tipo"], p["propuesta"]["agencia"], A[p["propuesta"]["agencia"]]["nombre"], p["propuesta"]["regla"], p["url"]])
        elif p["agencia"] is None:
            revisar.append([p["id"], p["titulo"], p["tipo"], "", "", "sin propuesta", p["url"]])
    usados = {p["agencia"] for p in prods} | {p["propuesta"]["agencia"] for p in prods if p["propuesta"]}
    agencias = [a for a in A.values() if a["id"] in usados]
    doc = {"generado": HOY.isoformat(),
           "fuentes": {"inventario": {"archivo": INV, "sitio": "https://www.estadisticas.pr.gov/productos", "consultado": "2026-12-02", "productos": len(filas)},
                       "calendario": cal["fuente"]},
           "reglas": {"frecuencia_dias": FREQ_DIAS, "margen_dias": MARGEN, "reciente_desde": "2016"},
           "agencias": agencias, "productos": prods}
    with open(SAL, "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":")); f.write("\n")
    with open(REV, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f); w.writerow(["producto", "titulo", "tipo", "agencia_propuesta", "nombre_agencia_propuesta", "regla", "url"]); w.writerows(revisar)
    from collections import Counter
    print(f"{len(prods)} productos · {len(agencias)} agencias · estructura {sum(p['lugar']=='estructura' for p in prods)} · caja {sum(p['lugar']=='caja' for p in prods)}")
    print("estados en estructura:", Counter(p["estado"] for p in prods if p["lugar"] == "estructura"))
    print("sin agencia:", sum(p["agencia"] is None for p in prods), "· propuestas:", sum(bool(p["propuesta"]) for p in prods))

if __name__ == "__main__":
    main()
