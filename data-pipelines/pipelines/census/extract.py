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
    import dsdp as ds
    import plotly.express as plx
    import yaml
    import re
    from census import census_extractor

    return census_extractor, ds, mo, pl, yaml


@app.cell
def _(ds):
    LOCALE = 'pl'
    EDITION = 2025
    DIFFS_YEARS: list[int] = []

    pipeline = ds.Pipeline(__file__)
    raw_answers = ds.Dataset(pipeline, "raw", "answers")
    extracted_stats = ds.Dataset(pipeline, "extracted", "stats")
    return EDITION, LOCALE, pipeline, raw_answers


@app.cell
def _(EDITION, LOCALE, pipeline, yaml):
    with open(pipeline.project_path.parent / "locale" / LOCALE / "config.suml", 'r', encoding='utf-8') as _f:
        _config = yaml.safe_load(_f)

    edition = _config['census']['editions'][EDITION]
    questions: dict[str, dict] = edition['questions']
    relevant_genders = edition['relevant']

    # {k: q['question'] for k, q in questions.items()}
    return questions, relevant_genders


@app.cell
def _():
    # TODO graphs only

    colours = ['#c71585']
    colours_multi = ['#c71585', '#8b0f7a', '#15c79c', '#20a0d7']

    font_family = 'Nunito, "Open Sans", sans-serif'

    graph_head = '''
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500&display=swap" rel="stylesheet">
    '''
    return


@app.cell
def _(pl, questions: dict[str, dict]):
    GROUPS = {
        'general': True,
    }

    for question_key, question_config in questions.items():
        if (
            'report' not in question_config
            or not isinstance(question_config['report'], dict)
            or 'groups' not in question_config['report']
       ):
            continue

        groups_config = question_config['report']['groups']

        if 'split' in groups_config:
            for group_name, filter_value in groups_config['split'].items():
                GROUPS[group_name] = pl.col(question_key + '_') == filter_value
        elif 'splitAgeCutoff' in groups_config:
            GROUPS['younger'] = pl.col('age') < groups_config['splitAgeCutoff']
            GROUPS['older'] = pl.col('age') >= groups_config['splitAgeCutoff']

    GROUPS
    return (GROUPS,)


@app.cell
def _(census_extractor, pl, questions: dict[str, dict]):
    def analyse(group: str, df: pl.DataFrame, full_df: pl.DataFrame):
        if not len(df):
            return {}

        # Derive the transition filter value from whichever sub-question is conditional on transitionAnswered
        transition_value = next(
            (q['conditionalValue'] for q in questions.values()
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

        for key, q in questions.items():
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
def _(EDITION, LOCALE, mo, pl, raw_answers, relevant_genders):
    _raw_answers_path = raw_answers.get_dir() / f"census-{LOCALE}-{EDITION}.csv"
    if not _raw_answers_path.exists():
        raise FileNotFoundError(f"Please download the latest export.csv file and place it in {_raw_answers_path}")

    answers_df = (
        pl.read_csv(_raw_answers_path)
        .filter(pl.col('genderIdentity_').is_in(relevant_genders))
        .with_columns(
            (pl.lit(EDITION) - pl.col('birthYear_')).alias('age')
        )
        .with_columns(
            pl.when(pl.col('age') > 100).then(None).otherwise(pl.col('age')).alias('age')
        )
    )

    # Clean HTML underline tags from transition answer columns
    for q_key in ['transitionSocial', 'transitionName', 'transitionMarker', 'transitionPhysical', 'transitionHormonal', 'transitionSurgical']:
        answers_df = answers_df.with_columns(
            pl.col(f'{q_key}_').str.replace_all('<u>', '').str.replace_all('</u>', '')
        )


    mo.vstack([
        mo.md("# Answers"),
        answers_df
    ])
    return (answers_df,)


@app.cell
def _(GROUPS, analyse, answers_df, mo):
    stats = {
        group: analyse(group, answers_df.filter(group_filter), answers_df)
        for group, group_filter in mo.status.progress_bar(GROUPS.items())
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


if __name__ == "__main__":
    app.run()
