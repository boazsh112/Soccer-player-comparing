# App.py
from flask import Flask, jsonify, request, render_template
from flask_cors import CORS
import pandas as pd
import numpy as np
from pathlib import Path

# -----------------------
# הגדרות בסיס
# -----------------------
app = Flask(__name__, template_folder="templates", static_folder="static")

# אפשר בקשות מ-127.0.0.1:5500 (לייב-סרבר) וגם מ-5000 (Flask)
CORS(app, resources={
    r"/*": {
        "origins": [
            "http://127.0.0.1:5500", "http://localhost:5500",
            "http://127.0.0.1:5000", "http://localhost:5000"
        ]
    }
})

BASE_DIR = Path(__file__).resolve().parent
CSV_PATH = BASE_DIR / "stats.csv"   # ה-CSV באותה תיקייה של הקובץ

# -----------------------
# קריאת CSV גמישה
# -----------------------
def read_csv_flex(path: Path) -> pd.DataFrame:
    """
    קורא CSV עם ניסיונות לקידוד/מפריד שונים.
    """
    encodings = ["utf-8-sig", "utf-8", "cp1255", "iso-8859-8", "windows-1255", "windows-1252", "latin1"]
    seps = [",", ";", "\t"]
    last_err = None
    for enc in encodings:
        for sep in seps:
            try:
                return pd.read_csv(path, encoding=enc, sep=sep)
            except Exception as e:
                last_err = e
                continue
    # זיהוי אוטומטי של מפריד
    try:
        return pd.read_csv(path, encoding="latin1", sep=None, engine="python")
    except Exception as e:
        last_err = e
    raise last_err

if not CSV_PATH.exists():
    raise FileNotFoundError(f"לא נמצא {CSV_PATH}. ודא שהקובץ stats.csv באותה תיקייה של App.py.")

df = read_csv_flex(CSV_PATH)

# ניקוי כותרות ושמות
df.columns = [str(c).strip() for c in df.columns]

# -----------------------
# זיהוי עמודת שם השחקן
# -----------------------
name_col = None
preferred = {"player", "player_name", "name", "full_name", "full name"}
for c in df.columns:
    if str(c).strip().lower() in preferred:
        name_col = c
        break

if name_col is None:
    # בחר את העמודה הטקסטואלית הראשונה כבדרך-כלל שם
    candidates = [c for c in df.columns if df[c].dtype == "object"]
    if not candidates:
        raise ValueError("לא נמצאה עמודת שם (טקסט). הוסף עמודה בשם player/name וכד'.")
    name_col = candidates[0]

# המרת עמודת שם למחרוזת וניקוי רווחים
df[name_col] = df[name_col].astype(str).str.strip()

# -----------------------
# 🔹 זיהוי עמודת עמדה (POSITION/Pos) — תוספת
# -----------------------
position_col = None
for c in df.columns:
    cl = str(c).strip().lower()
    if cl in {"position", "pos"}:
        position_col = c
        break

# -----------------------
# 🔹 זיהוי עמודות ליגה/קבוצה/לאום — תוספת
#     (נשען על שמות שכיחים בקבצים שלך: Comp, Squad, Nation)
# -----------------------
league_col = None
squad_col  = None
nation_col = None

for c in df.columns:
    cl = str(c).strip().lower()
    if league_col is None and cl in {"league", "comp", "competition"}:
        league_col = c
    if squad_col is None and cl in {"squad", "team", "club"}:
        squad_col = c
    # 🔸 הרחבה מינימלית כאן בלבד:
    if nation_col is None and cl in {"nation", "country", "nationality", "nat"}:
        nation_col = c

# -----------------------
# זיהוי עמודות מדדים (מספריות)
# -----------------------
for c in df.columns:
    if c == name_col:
        continue
    if df[c].dtype == "object":
        df[c] = pd.to_numeric(df[c].str.replace(",", ""), errors="ignore")

metric_cols = [c for c in df.columns if c != name_col and pd.api.types.is_numeric_dtype(df[c])]
if not metric_cols:
    raise ValueError("לא נמצאו עמודות מדדים מספריות. ודא שיש עמודות מספריות ב-stats.csv.")

# טווחי מינימום/מקסימום לכל מדד (לנרמול 0–100)
minmax = {c: (float(np.nanmin(df[c].values)), float(np.nanmax(df[c].values))) for c in metric_cols}

def get_player_agg_row(player_name: str):
    """
    מאחזר את כל הרשומות של השחקן ומחזיר ממוצע לכל מדד.
    """
    sub = df[df[name_col].astype(str) == str(player_name)]
    if sub.empty:
        return None
    return sub[metric_cols].mean(numeric_only=True)

def normalize_series(s: pd.Series) -> dict:
    """
    מנרמל סדרה לערכים 0–100 לפי min/max פר-מדד.
    אם max=min או ערך חסר, מוחזר None למדד זה.
    """
    out = {}
    for c, v in s.items():
        mn, mx = minmax[c]
        if pd.isna(v) or mx == mn:
            out[c] = None
        else:
            out[c] = (float(v) - mn) / (mx - mn) * 100.0
    return out

# -----------------------
# 🔹 עזר לפילוח עמדות — תוספת
# -----------------------
def _positions_unique():
    """
    מחזיר רשימת עמדות ייחודיות (ממוינות) אם קיימת עמודת עמדה.
    """
    if position_col and position_col in df.columns:
        return (
            df[position_col]
            .dropna()
            .astype(str)
            .str.strip()
            .replace("", np.nan)
            .dropna()
            .drop_duplicates()
            .sort_values()
            .tolist()
        )
    return []

# -----------------------
# 🔹 עזר כללי לערכים ייחודיים — תוספת
# -----------------------
def _unique_values(col_name: str):
    if col_name and col_name in df.columns:
        return (
            df[col_name]
            .dropna()
            .astype(str)
            .str.strip()
            .replace("", np.nan)
            .dropna()
            .drop_duplicates()
            .sort_values()
            .tolist()
        )
    return []

# --- הוספה: עזר ייחודי עם subset (לא במקום _unique_values) ---
def _unique_list(col_name: str, subset: pd.DataFrame | None = None):
    """
    מחזיר רשימת ערכים ייחודית ממוינת לעמודה נתונה, מתוך תת־דאטהפריים נתון (subset).
    אם subset לא סופק – משתמשים ב-df המלא.
    """
    src = subset if subset is not None else df
    if col_name and col_name in src.columns:
        return (
            src[col_name]
            .dropna()
            .astype(str)
            .str.strip()
            .replace("", np.nan)
            .dropna()
            .drop_duplicates()
            .sort_values()
            .tolist()
        )
    return []

# -----------------------
# ראוטים
# -----------------------
@app.get("/")
def index():
    return render_template("index.html")

@app.get("/health")
def health():
    return jsonify({
        "status": "ok",
        "csv_path": str(CSV_PATH),
        "columns": list(map(str, df.columns)),
        "name_column": name_col,
        "position_column": position_col,                 # 🔹 תוספת מידע
        "positions_count": len(_positions_unique()),     # 🔹 תוספת מידע
        # 🔹 מידע עזר למסננים החדשים (אופציונלי אך נוח לדיבוג)
        "league_column": league_col,
        "squad_column": squad_col,
        "nation_column": nation_col,
        "leagues_count": len(_unique_values(league_col)),
        "squads_count": len(_unique_values(squad_col)),
        "nations_count": len(_unique_values(nation_col)),
        "players_count": int(df[name_col].nunique()),
        "metrics_count": len(metric_cols)
    })

@app.get("/players")
def players():
    names = (
        df[name_col]
        .dropna()
        .astype(str)
        .drop_duplicates()
        .sort_values()
        .tolist()
    )
    return jsonify({"name_column": name_col, "players": names})

@app.get("/metrics")
def metrics():
    return jsonify({"metrics": metric_cols})

@app.get("/stats")
def stats():
    players_param = request.args.get("players", "").strip()
    if not players_param:
        return jsonify({"error": "חסר פרמטר players. לדוגמה: ?players=שם1,שם2"}), 400

    names = [p.strip() for p in players_param.split(",") if p.strip()]
    if len(names) == 0:
        return jsonify({"error": "יש לציין לפחות שחקן אחד"}), 400
    if len(names) > 2:
        names = names[:2]  # עד שני שחקנים

    datasets = []
    for nm in names:
        row = get_player_agg_row(nm)
        if row is None:
            datasets.append({"label": nm, "error": "שחקן לא נמצא"})
            continue

        raw = {c: (None if pd.isna(v) else float(v)) for c, v in row.items()}
        normalized = normalize_series(row)

        datasets.append({
            "label": nm,
            "raw": raw,
            "normalized": normalized
        })

    return jsonify({
        "name_column": name_col,
        "metrics": metric_cols,
        "datasets": datasets
    })

# -----------------------
# 🔹 ראוטים חדשים למסננים בצד-לקוח
# -----------------------
@app.get("/facets")
def facets():
    """
    מחזיר רשימות לערכי פילטרים כדי לבנות דרופדאונים בצד הלקוח.
    """
    return jsonify({
        "positions": _positions_unique(),
        "position_column": position_col,
        # 🔹 חדשים:
        "leagues": _unique_values(league_col),
        "league_column": league_col,
        "squads": _unique_values(squad_col),
        "squad_column": squad_col,
        "nations": _unique_values(nation_col),
        "nation_column": nation_col,
    })

@app.get("/players_filtered")
def players_filtered():
    """
    מחזיר שמות שחקנים מסוננים לפי פרמטרים:
    /players_filtered?position=...&league=...&squad=...&nation=...
    כל המסננים נבדקים ב-AND (אם נשלחו).
    """
    position = (request.args.get("position") or "").strip()
    league   = (request.args.get("league") or "").strip()
    squad    = (request.args.get("squad") or "").strip()
    nation   = (request.args.get("nation") or "").strip()

    subset = df
    if position and position_col and position_col in df.columns:
        subset = subset[subset[position_col].astype(str).str.strip() == position]
    if league and league_col and league_col in df.columns:
        subset = subset[subset[league_col].astype(str).str.strip() == league]
    if squad and squad_col and squad_col in df.columns:
        subset = subset[subset[squad_col].astype(str).str.strip() == squad]
    if nation and nation_col and nation_col in df.columns:
        subset = subset[subset[nation_col].astype(str).str.strip() == nation]

    names = (
        subset[name_col]
        .dropna()
        .astype(str)
        .drop_duplicates()
        .sort_values()
        .tolist()
    )

    return jsonify({
        "name_column": name_col,
        "position_column": position_col,
        "position_filter": position,
        # 🔹 מידע על שאר המסננים (לא חובה לשימוש ב-UI, אבל שימושי)
        "league_filter": league,
        "squad_filter": squad,
        "nation_filter": nation,
        "players": names
    })

# --- הוספה: החזרת רשימת קבוצות (Team/Squad/Club) לפי מסננים ---
@app.get("/squads_filtered")
def squads_filtered():
    """
    מחזיר רשימת קבוצות מסוננת לפי league (ואופציונלית גם position/nation).
    דוגמה: /squads_filtered?league=Premier%20League&position=FW&nation=England
    """
    position = (request.args.get("position") or "").strip()
    league   = (request.args.get("league")   or "").strip()
    nation   = (request.args.get("nation")   or "").strip()

    subset = df
    if position and position_col and position_col in df.columns:
        subset = subset[subset[position_col].astype(str).str.strip() == position]
    if league and league_col and league_col in df.columns:
        subset = subset[subset[league_col].astype(str).str.strip() == league]
    if nation and nation_col and nation_col in df.columns:
        subset = subset[subset[nation_col].astype(str).str.strip() == nation]

    squads = _unique_list(squad_col, subset) if squad_col else []
    return jsonify({"squads": squads})

# --- חדש: החזרת רשימת לאומים (Nation) לפי מסננים קיימים ---
@app.get("/nations_filtered")
def nations_filtered():
    """
    מחזיר רשימת לאומים מסוננת לפי league/squad/position (כל מה שנשלח).
    דוגמה: /nations_filtered?league=La%20Liga&squad=Barcelona&position=FW
    """
    position = (request.args.get("position") or "").strip()
    league   = (request.args.get("league")   or "").strip()
    squad    = (request.args.get("squad")    or "").strip()

    subset = df
    if position and position_col and position_col in df.columns:
        subset = subset[subset[position_col].astype(str).str.strip() == position]
    if league and league_col and league_col in df.columns:
        subset = subset[subset[league_col].astype(str).str.strip() == league]
    if squad and squad_col and squad_col in df.columns:
        subset = subset[subset[squad_col].astype(str).str.strip() == squad]

    nations = _unique_list(nation_col, subset) if nation_col else []
    return jsonify({"nations": nations})

# -----------------------
# הרצה
# -----------------------
if __name__ == "__main__":
    # פתח רק מקומית; לשיתוף ברשת מקומית ניתן לשנות ל- host="0.0.0.0"
    app.run(host="127.0.0.1", port=5000, debug=True)
