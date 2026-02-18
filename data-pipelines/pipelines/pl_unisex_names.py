# /// script
# dependencies = [
#     "altair==6.0.0",
#     "icecream==2.1.10",
#     "marimo",
#     "pandas==3.0.1",
#     "plotly[express]==6.5.2",
#     "polars==1.38.1",
#     "pyarrow==23.0.1",
#     "pydantic-ai==1.60.0",
#     "pyyaml==6.0.3",
#     "requests==2.32.5",
# ]
# requires-python = ">=3.12"
# ///

import marimo

__generated_with = "0.19.11"
app = marimo.App(width="medium")


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Scaffolding
    """)
    return


@app.cell
def _():
    import marimo as mo
    import polars as pl
    import os
    from pathlib import Path
    from icecream import ic
    from datetime import datetime
    import re
    import altair as alt
    import dsdp as ds
    import plotly.express as plx

    # TODO logger
    return Path, ds, mo, pl, plx, re


@app.cell
def _(ds):
    pipeline = ds.Pipeline(__file__)
    return (pipeline,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # PESEL dataset
    """)
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    ## Fetch
    """)
    return


@app.cell
def _(ds, pipeline):
    raw_pesel_names = ds.Dataset(pipeline, "raw", "pesel_names")
    pesel_source = ds.HttpZipSource("https://api.dane.gov.pl/datasets/1667,lista-imion-wystepujacych-w-rejestrze-pesel-osoby-zyjace/resources/files/download")
    pesel_source.update(raw_pesel_names)
    return (raw_pesel_names,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    ## Raw layer
    """)
    return


@app.cell
def _(Path, pl, raw_pesel_names, re):
    # TODO folder class

    def parse_folder_name(folder_name: str) -> tuple[str, str, str, str]:
        # TODO stricter matching
        gender = "M" if "meskich" in folder_name else "F"

        # Extract full date
        date_match = re.search(r"stan na (\d{2}\.\d{2}\.\d{4})", folder_name)
        date_str = date_match.group(1) if date_match else "unknown"

        # TODO stricter matching
        name_type = "given" if "pierwsze" in folder_name else "middle"

        return gender, name_type, date_str

    def ingest_pesel_data(raw_dir: Path) -> pl.DataFrame:
        data_frames = []

        for folder in raw_dir.iterdir():
            if not folder.is_dir():
                continue

            gender, name_type, date_str = parse_folder_name(folder.name)

            # Find CSV file in the folder
            csv_file = next((f for f in folder.iterdir() if f.suffix == ".csv"), None)
            if not csv_file:
                continue

            # Read CSV and add metadata columns
            df = pl.read_csv(csv_file, infer_schema_length=1000)
            df = df.with_columns(
                pl.lit(gender).alias("gender"),
                pl.lit(date_str).alias("date"),
                pl.lit(name_type).alias("name_type"),
                pl.lit(folder.name).alias("_source_folder")
            )

            data_frames.append(df)

        return data_frames



    pesel_data = ingest_pesel_data(raw_pesel_names.get_dir())
    return (pesel_data,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    ## Normalised layer
    """)
    return


@app.cell
def _(pesel_data, pl):
    def normalise_pesel_file(df: pl.DataFrame) -> pl.DataFrame:
        name_col = None
        count_col = None

        for col in df.columns:
            if col.upper() in ['IMIĘ_PIERWSZE', 'IMIĘ PIERWSZE', 'IMIĘ 1', 'IMIĘ DRUGIE', 'IMIĘ_DRUGIE']:
                name_col = col
            elif col.upper() in ['LICZBA WYSTĄPIEŃ', 'LICZBA_WYSTĄPIEŃ', 'LICZBA', 'Liczba']:
                count_col = col

        if not name_col or not count_col:
            raise Exception(f"Cannot determine columns out of: {df.columns}")

        return (
            df.rename({
                name_col: "name",
                count_col: "count"
            })
            .with_columns(
                pl.col("name").str.to_uppercase().alias("name"),
                pl.col("date")
                    .str.strptime(pl.Date, "%d.%m.%Y", strict=False)
                    .dt.year()
                    .alias("year"),
            )
            .select([
                "year", "name", "gender", "name_type", "count", "_source_folder"
            ])
        )

    normalised_pesel_names = pl.concat([normalise_pesel_file(df) for df in pesel_data], how="vertical")
    normalised_pesel_names
    return (normalised_pesel_names,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Neutral names dataset
    """)
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    ## Fetch
    """)
    return


@app.cell
def _(ds, pipeline):
    raw_neutral_names = ds.Dataset(pipeline, "raw", "neutral_names")
    neutral_names_source = ds.HttpSource("https://zaimki.pl/api/names")
    neutral_names_source.update(raw_neutral_names)
    return (raw_neutral_names,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    ## Normalised layer
    """)
    return


@app.cell
def _(pl, raw_neutral_names):
    neutral_names_df = (
        pl.read_json(raw_neutral_names.get_dir() / 'names.json')
        .filter(pl.col("locale") == "pl")
        .with_columns(
            pl.col("name").str.split("/").alias("names")
        )
        .explode("names")
        .select(
            pl.col("names").str.to_uppercase().alias("name")
        )
        .filter(pl.col("name") != "")
    )
    neutral_names_df
    return (neutral_names_df,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Enrichment
    """)
    return


@app.cell
def _(neutral_names_df, normalised_pesel_names, pl):
    enriched_names = (
        normalised_pesel_names
        .with_columns(
            pl.col("name").is_in(neutral_names_df["name"].implode()).alias("is_neutral")
        )
        .drop("_source_folder")
    )

    enriched_names
    return (enriched_names,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Analysis
    """)
    return


@app.cell
def _(enriched_names, pl):
    aggregated_names_neutral_by_year = (
        enriched_names
        .group_by(["year", "name_type"])
        .agg(
            pl.col("count").sum().alias("count"),
            pl.col("count").filter(pl.col("is_neutral")).sum().alias("neutral_count")
        )
        .with_columns(
            (pl.col("neutral_count") / pl.col("count") * 100).round(2).alias("neutral_percentage")
        )
        .pivot(
            values=["count", "neutral_count", "neutral_percentage"],
            index="year",
            on="name_type"
        )
        .rename({
            "count_given": "given_count",
            "count_middle": "middle_count",
            "neutral_count_given": "given_neutral_count",
            "neutral_count_middle": "middle_neutral_count",
            "neutral_percentage_given": "given_neutral_percentage",
            "neutral_percentage_middle": "middle_neutral_percentage"
        })
        .sort("year")
    )

    aggregated_names_neutral_by_year
    return (aggregated_names_neutral_by_year,)


@app.cell
def _(aggregated_names_neutral_by_year, plx):
    (
        plx.line(
            aggregated_names_neutral_by_year.to_pandas(),
            x="year",
            y=["given_neutral_percentage", "middle_neutral_percentage"],
            labels={
                "value": "Neutral Name Percentage (%)",
                "variable": "Name Type",
                "year": "Year"
            },
            title="Percentage of Neutral Names Over Time by Name Type",
            color_discrete_map={
                "given_neutral_percentage": "#1f77b4",
                "middle_neutral_percentage": "#ff7f0e"
            }
        )
        .update_layout(
            hovermode="x unified",
            legend_title_text="Name Type",
            legend=dict(
                yanchor="bottom",
                y=1.02,
                xanchor="right",
                x=0.98
            )
        )
    )
    return


if __name__ == "__main__":
    app.run()
