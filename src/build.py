"""Junta src/js/*.js (na ordem do nome) em public/js/atelie.js e copia a página e o estilo."""
import pathlib
R = pathlib.Path(__file__).resolve().parent.parent
partes = sorted((R / "src/js").glob("*.js"))
js = "// Gerado por src/build.py. Mude os arquivos em src/js.\n{\n" + "".join(f"// ===== {p.name}\n{p.read_text(encoding='utf-8')}\n" for p in partes) + "}\n"
(R / "public/js/atelie.js").write_text(js, encoding="utf-8")
(R / "public/css/atelie.css").write_text((R / "src/css/atelie.css").read_text(encoding="utf-8"), encoding="utf-8")
(R / "public/atelie.html").write_text((R / "src/atelie.html").read_text(encoding="utf-8"), encoding="utf-8")
print(len(partes), "arquivos juntados")
