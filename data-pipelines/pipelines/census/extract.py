# /// script
# dependencies = [
#     "duckdb==1.4.4",
#     "marimo",
#     "plotly[express]==6.6.0",
#     "polars==1.38.1",
#     "pydantic-ai==1.64.0",
#     "pyyaml==6.0.3",
#     "requests==2.32.5",
# ]
# requires-python = ">=3.12"
# ///

import marimo

__generated_with = "0.22.0"
app = marimo.App(width="columns")


@app.cell(column=0)
def _():
    import marimo as mo
    import polars as pl
    import plotly.express as plx
    import re
    import json

    import dsdp as ds
    from census import CensusConfig, census_extractor

    return CensusConfig, census_extractor, ds, json, mo, pl


@app.cell
def _(CensusConfig, ds):
    pipeline = ds.Pipeline(__file__)

    config = CensusConfig(
        'pl',
        2025,
        pipeline.project_path.parent,
    )

    raw_answers = ds.Dataset(pipeline, "raw", "answers")
    extracted_stats = ds.Dataset(pipeline, "extracted", f"{config.locale}-{config.edition}")
    return config, extracted_stats, raw_answers


@app.cell
def _(census_extractor, config, pl):
    def analyse(group: str, df: pl.DataFrame, full_df: pl.DataFrame):
        if not len(df):
            return {}

        # Derive the transition filter value from whichever sub-question is conditional on transitionAnswered
        transition_value = next(
            (q['conditionalValue'] for q in config.questions.values()
             if q.get('conditionalOn') == 'transitionAnswered'
             and isinstance(q.get('conditionalValue'), str)),
            None,
        )
        df_transition = df.filter(pl.col('transitionAnswered_') == transition_value) if transition_value else df.head(0)

        n = len(df)
        stats = {
            'size': n,
            'size_subset_percent': census_extractor.percent(n, len(full_df)),
            'size_transition': len(df_transition),
            'size_transition_subset_percent': census_extractor.percent(len(df_transition), n),
            'age': census_extractor.build_ages_histogram(df),
            'ageStats': {
                'avg': round(df['age'].mean(), 1),
                'median': round(df['age'].median(), 1),
                'std': round(df['age'].std(), 1),
                'adults': census_extractor.percent(df.filter(pl.col('age') >= 18).height, n),
                'adults_count': df.filter(pl.col('age') >= 18).height,
                'under_30': census_extractor.percent(df.filter(pl.col('age') < 30).height, n),
                'under_30_count': df.filter(pl.col('age') < 30).height,
                'over_30': census_extractor.percent(df.filter(pl.col('age') >= 30).height, n),
                'over_30_count': df.filter(pl.col('age') >= 30).height,
                'under_25': census_extractor.percent(df.filter(pl.col('age') < 25).height, n),
                'under_25_count': df.filter(pl.col('age') < 25).height,
                'over_25': census_extractor.percent(df.filter(pl.col('age') >= 25).height, n),
                'over_25_count': df.filter(pl.col('age') >= 25).height,
            },
        }

        for key, q in config.questions.items():
            report = q.get('report')
            if not report:
                continue
            if isinstance(report, bool):
                report = {}

            target_df = df_transition if report.get('transition_only') else df
            aggregates = report.get('aggregates', False)

            if q['type'] == 'checkbox':
                stats[key] = census_extractor.extract_question(
                    target_df,
                    key,
                    include_aggregates=(aggregates == 'included'),
                    remove_underscores=report.get('remove_underscores', True),
                )
            else:
                stats[key] = census_extractor.extract_question_single(
                    target_df,
                    key,
                    include_aggregates=(aggregates == 'included'),
                )

            if aggregates == 'separate':
                stats[f'{key}Aggr'] = census_extractor.extract_question(
                    target_df,
                    key,
                    include_answers=False,
                    include_aggregates=True,
                )

            if sentiment_map := report.get('sentiment', None):
                sentiment_map = { k.replace('-', ' '): v for k, v in sentiment_map.items() }
                stats[f'{key}Sentiment'] = census_extractor.extract_sentiment(
                    target_df,
                    stats[key],
                    sentiment_map
                )

        # TODO
        # stats_json['diff'] = {}
        # for prev_year in (DIFFS_YEARS or []):
        #     prev_year_key = f'spurnakanning-{prev_year}'
        #     file_path = outputDir.parent / prev_year_key / group / 'stats.json'
        #     if not file_path.exists():
        #         continue
        #     with open(file_path, 'r') as f:
        #         prev_stats = json.load(f)
        #         stats_json['diff'][prev_year_key] = {}
        #         for k, v in stats_json.items():
        #             if type(v) != dict or k == 'diff' or k not in prev_stats:
        #                 continue
        #             stats_json['diff'][prev_year_key][k] = {}
        #             for kk, vv in v.items():
        #                 if kk not in prev_stats[k]:
        #                     continue
        #                 stats_json['diff'][prev_year_key][k][kk] = round(vv - prev_stats[k][kk], 1)

        return stats


    return (analyse,)


@app.cell(column=1)
def _(config, mo, pl, raw_answers):
    _raw_answers_path = raw_answers.get_dir() / f"census-{config.locale}-{config.edition}.csv"
    if not _raw_answers_path.exists():
        raise FileNotFoundError(f"Please download the latest export csv file and place it in {_raw_answers_path}")

    answers_df = (
        pl.read_csv(_raw_answers_path)
        .filter(pl.col('genderIdentity_').is_in(config.relevant_genders))
        .with_columns(
            (pl.lit(config.edition) - pl.col('birthYear_')).alias('age')
        )
        .with_columns(
            pl.when(pl.col('age') > 100).then(None).otherwise(pl.col('age')).alias('age')
        )
    )

    # Clean HTML underline tags from transition answer columns
    for q_key in ['transitionSocial', 'transitionName', 'transitionMarker', 'transitionPhysical', 'transitionHormonal', 'transitionSurgical']:
        answers_df = answers_df.with_columns(
            pl.col(f'{q_key}_').str.replace_all('{#underline}', '').str.replace_all('{/underline}', '')
        )


    mo.vstack([
        mo.md("# Answers"),
        answers_df
    ])
    return (answers_df,)


@app.cell
def _(analyse, answers_df, config, mo):
    stats = {
        group: analyse(group, answers_df.filter(group_filter), answers_df)
        for group, group_filter in mo.status.progress_bar(config.groups.items())
    }

    # stats

    # analyse('general', answers_df, answers_df)
    return (stats,)


@app.cell
def _(mo, stats):
    group_dropdown = mo.ui.dropdown(
        label="Display raw stats for group: ",
        options=stats.keys(),
        value="general",
    )

    group_dropdown
    return (group_dropdown,)


@app.cell
def _(group_dropdown, stats):
    stats[group_dropdown.value]
    return


@app.cell
def _(extracted_stats, json, mo, stats):
    for group, group_stats in mo.status.progress_bar(stats.items()):
        with open(extracted_stats.get_dir() / f"{group}.json", "w+") as f:
            f.write(json.dumps(group_stats, indent=4))

    mo.md(f"Saved stats to {extracted_stats.get_dir()}")
    return


if __name__ == "__main__":
    app.run()
