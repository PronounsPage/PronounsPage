# /// script
# dependencies = [
#     "altair==6.0.0",
#     "icecream==2.1.10",
#     "marimo",
#     "matplotlib==3.10.8",
#     "matplotlib-venn==1.1.2",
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

__generated_with = "0.20.2"
app = marimo.App(width="full")


@app.cell
def _():
    import marimo as mo
    import polars as pl
    import dsdp as ds
    import plotly.express as plx

    # TODO logger
    return ds, mo, pl, plx


@app.cell
def _(ds, pl):
    pipeline = ds.Pipeline(__file__)
    names = ds.Dataset(pipeline, "enriched", "names").read_table()
    latest_year = names.select(pl.col("year").max()).item()
    return latest_year, names


@app.cell(hide_code=True)
def _(latest_year, mo):
    mo.md(f"""
    # Imiona „unisex” w rejestrze PESEL

    Imiona noszone zarówno przez osoby o płci metrykalnej żeńskiej, jak i męskiej. Dane za rok: {latest_year}
    """)
    return


@app.cell
def _(latest_year, names, pl):
    enriched_names = (
        names
        .filter(pl.col("year") == latest_year)
        .group_by(["name", "name_type", "gender"])
        .agg(
            pl.col("count").sum().alias("count"),
            pl.col("is_neutral").first().alias("is_neutral")
        )
        .pivot(
            values="count",
            index=["name", "name_type", "is_neutral"],
            on="gender"
        )
        .rename({
            "M": "count_men",
            "F": "count_women"
        })
        .pivot(
            values=["count_men", "count_women"],
            index=["name", "is_neutral"],
            on="name_type"
        )
        .with_columns(
            (pl.col("count_men_given") + pl.col("count_men_middle")).alias("count_men"),
            (pl.col("count_women_given") + pl.col("count_women_middle")).alias("count_women"),
        )
        .with_columns(
            (pl.col("count_men") + pl.col("count_women")).alias("count_all"),
            (pl.min_horizontal(pl.col("count_women"), pl.col("count_men")).alias("factor"))
        )
        .with_columns(
            (
                (pl.col("factor") / (pl.col("count_all")))
                .round(3)
                .alias("balance")
            )
        )
        .select([
            "name",
            "is_neutral",
            "count_men",
            "count_men_given",
            "count_men_middle",
            "count_women",
            "count_women_given",
            "count_women_middle",
            "count_all",
            "balance",
            "factor"
        ])
        .sort("name")
    )
    return (enriched_names,)


@app.cell
def _(enriched_names, pl):
    unisex_names = enriched_names.filter(
        (pl.col("count_men") > 0) &
        (pl.col("count_women") > 0)
    )
    return (unisex_names,)


@app.cell
def _(mo):
    filter_min_popularity = mo.ui.slider(
        label="Pokaż tylko imiona noszone przez co najmniej tyle osób każdej płci metrykalnej:",
        start=0,
        stop=300,
        step=10,
        value=50,
        show_value=True,
    )

    filter_min_popularity
    return (filter_min_popularity,)


@app.cell
def _(filter_min_popularity, pl, unisex_names):
    unisex_names.filter(
        (pl.col("count_men") > filter_min_popularity.value) &
        (pl.col("count_women") > filter_min_popularity.value)
    )
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Porównanie listy imion „unisex” i „neturalnych”
    """)
    return


@app.cell
def _(names, pl, unisex_names):
    unisex_names_set = set(unisex_names.select('name').unique().to_series().to_list())
    neutral_names_set = set(names.filter(pl.col('is_neutral') == True).select('name').unique().to_series().to_list())
    return neutral_names_set, unisex_names_set


@app.cell
def _(neutral_names_set, unisex_names_set):
    import matplotlib.pyplot as plt
    from matplotlib_venn import venn2

    plt.figure(figsize=(8, 6))
    venn = venn2(
        [unisex_names_set, neutral_names_set],
        set_labels=("Imiona unisex", "Imiona neutralne"),
        set_colors=("#1f77b4", "#ff7f0e"),
        alpha=0.7
    )

    plt.title("Porównanie imion unisex i neutralnych", pad=20, fontsize=14)
    plt.gca()
    return


@app.cell(hide_code=True)
def _(mo, neutral_names_set, unisex_names_set):
    intersection = sorted(list(unisex_names_set.intersection(neutral_names_set)))
    unisex_only = sorted(list(unisex_names_set - neutral_names_set))
    neutral_only = sorted(list(neutral_names_set - unisex_names_set))

    mo.accordion({
        f"Imiona w obu zbiorach ({len(intersection)})": mo.md(", ".join(intersection)),
        f"Imiona unisex, ale nie neutralne ({len(unisex_only)})": mo.md(", ".join(unisex_only)),
        f"Imiona neutralne, ale nie unisex: ({len(neutral_only)})": mo.md(", ".join(neutral_only)),
    })
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Popularność imion neutralnych na przestrzeni lat
    """)
    return


@app.cell
def _(mo, names, pl):
    aggregated_names_neutral_by_year = (
        names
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

    mo.accordion({
        "Pokaż tabelkę": aggregated_names_neutral_by_year,
    })
    return (aggregated_names_neutral_by_year,)


@app.cell
def _(aggregated_names_neutral_by_year, plx):
    (
        plx.line(
            aggregated_names_neutral_by_year
            .rename({
                "given_neutral_percentage": "Pierwsze imię",
                "middle_neutral_percentage": "Drugie imię"
            })
            .to_pandas(),
            x="year",
            y=["Pierwsze imię", "Drugie imię"],
            labels={
                "value": "Udział imion neutralnych (%)",
                "variable": "Rodzaj imienia",
                "year": "Rok"
            },
            title="Popularność imion neutralnych na przestrzeni lat",
            line_shape="linear",
            template="plotly_dark"
        )
        .update_traces(
            visible="legendonly",
            selector=lambda t: t.name == "Drugie imię"
        )
        .update_layout(
            hovermode="x unified",
            legend_title_text="Rodzaj imienia",
            legend=dict(
                yanchor="bottom",
                y=1.02,
                xanchor="right",
                x=0.98
            )
        )
    )
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Porównaj popularność wybranych imion na przestrzeni lat
    """)
    return


@app.cell
def _(mo, unisex_names):
    name_filter = mo.ui.multiselect.from_series(
        unisex_names.select('name').unique().sort('name').to_series(),
        label="Wybierz imiona:",
        value=["ANDREA", "DOMINIQUE"]
    )

    name_filter
    return (name_filter,)


@app.cell
def _(name_filter, names, pl, plx):
    (
        plx.line(
            names
            .filter(pl.col("name").is_in(name_filter.value))
            .group_by(["year", "name", "name_type"])
            .agg(pl.col("count").sum())
            .pivot(
                index=["year", "name"],
                on="name_type",
                values="count"
            )
            .rename({
                "given": "Pierwsze imię",
                "middle": "Drugie imię"
            })
            .melt(
                id_vars=["year", "name"],
                value_vars=["Pierwsze imię", "Drugie imię"],
                variable_name="Rodzaj imienia",
                value_name="Liczba"
            )
            .sort("year")
            .to_pandas(),
            x="year",
            y="Liczba",
            color="name",
            line_dash="Rodzaj imienia",
            line_shape="linear",
            labels={
                "year": "Rok",
                "Liczba": "Popularność imienia",
                "Rodzaj imienia": "Rodzaj",
                "name": "Imię"
            },
            title="Popularność wybranych imion na przestrzeni lat",
            template="plotly_dark"
        )
        .update_traces(
            line=dict(dash="solid"),
            selector=lambda t: t.name == "Pierwsze imię"
        )
        .update_traces(
            line=dict(dash="dash"),
            selector=lambda t: t.name == "Drugie imię"
        )
        .update_layout(
            hovermode="x unified",
            legend_title_text="Imię i rodzaj",
            legend=dict(
                yanchor="bottom",
                y=1.02,
                xanchor="right",
                x=0.98
            )
        )
    )
    return


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Pełna tabela imion
    """)
    return


@app.cell
def _(mo):
    filter_name = mo.ui.text(label="Imię")
    filter_gender = mo.ui.multiselect(
        label="Płeć metrykalna:",
        options=["M", "F"],
        value=["M", "F"],
    )
    filter_type = mo.ui.multiselect(
        label="Rodzaj",
        options=["given", "middle"],
        value=["given", "middle"],
    )

    mo.hstack([
        mo.md("**Filtruj listę**"),
        filter_name,
        filter_gender,
        filter_type,
    ])
    return filter_gender, filter_name, filter_type


@app.cell
def _(filter_gender, filter_name, filter_type, names, pl):
    names.filter(
        pl.col("name").str.to_lowercase().str.contains(filter_name.value.lower()),
        pl.col("gender").is_in(filter_gender.value),
        pl.col("name_type").is_in(filter_type.value),
    )
    return


if __name__ == "__main__":
    app.run()
